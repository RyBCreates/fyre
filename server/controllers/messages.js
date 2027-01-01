const pool = require("../db/pool");
const uuidRegex = require("../utils/validation");

const getMessages = async (req, res) => {
  try {
    const userId = req.userId;
    const conversationId = req.params.conversationId;
    const before = req.query.before ?? null;
    const pageSize = 20;

    if (typeof conversationId !== "string" || !uuidRegex.test(conversationId)) {
      return res.status(400).json({ error: "Invalid Conversation ID" });
    }

    if (
      before !== null &&
      (typeof before !== "string" || !uuidRegex.test(before))
    ) {
      return res.status(400).json({
        error: "Invalid message cursor",
      });
    }

    const conversationMember = await pool.query(
      `
        SELECT anchor.time_sent::text AS cursor_time
        FROM conversation_participants AS cp
        LEFT JOIN messages AS anchor
            ON anchor.conversation_id = cp.conversation_id
            AND anchor.message_id = $3::uuid
        WHERE cp.user_id = $1
            AND cp.conversation_id = $2
            AND cp.left_at IS NULL
         `,
      [userId, conversationId, before],
    );

    if (conversationMember.rows.length === 0) {
      return res.status(404).json({
        error: "Conversation Not Found",
      });
    }

    const cursorTime = conversationMember.rows[0].cursor_time;

    if (before !== null && cursorTime === null) {
      return res.status(400).json({
        error: "Message cursor not found",
      });
    }

    const messageResult = await pool.query(
      `SELECT
           m.message_id,
           m.conversation_id,
           m.sender_id,
           m.content,
           m.time_sent,
           mr.read_at
      FROM messages AS m
      JOIN conversation_participants AS cp
          ON m.conversation_id = cp.conversation_id
      JOIN conversations AS c
          ON c.conversation_id = m.conversation_id
      LEFT JOIN message_receipts AS mr
          ON mr.message_id = m.message_id
          AND mr.conversation_id = m.conversation_id
          AND m.sender_id = $1
          AND c.conversation_type = 'direct'
          AND mr.user_id = 
              CASE
                  WHEN c.user_a_id = $1 THEN c.user_b_id
                  ELSE c.user_a_id
              END
      WHERE cp.user_id = $1
          AND cp.conversation_id = $2
          AND cp.left_at IS NULL
          AND (
               $3::uuid IS NULL
               OR (m.time_sent, m.message_id)
                   < ($4::timestamptz, $3::uuid)
           )
       ORDER BY m.time_sent DESC, m.message_id DESC
       LIMIT $5`,
      [userId, conversationId, before, cursorTime, pageSize + 1],
    );

    const hasMore = messageResult.rows.length > pageSize;
    const pageRows = messageResult.rows.slice(0, pageSize);

    const messages = pageRows.map((message) => {
      return {
        messageId: message.message_id,
        content: message.content,
        conversationId: message.conversation_id,
        senderId: message.sender_id,
        timeSent: message.time_sent,
        readAt: message.read_at,
      };
    });

    const nextCursor = hasMore
      ? pageRows[pageRows.length - 1].message_id
      : null;

    return res.status(200).json({
      messages,
      hasMore,
      nextCursor,
    });
  } catch (error) {
    console.error("Error getting messages", error);
    res.status(500).json({ error: "Server error" });
  }
};

const sendMessage = async (req, res) => {
  try {
    const userId = req.userId;
    const conversationId = req.params.conversationId;
    const content = req.body?.content;

    if (typeof conversationId !== "string" || !uuidRegex.test(conversationId)) {
      return res.status(400).json({ error: "Invalid Conversation ID" });
    }

    if (typeof content !== "string") {
      return res
        .status(400)
        .json({ error: "Content of message is not a valid string" });
    }

    const normalizedContent = content.trim();

    if (normalizedContent === "") {
      return res.status(400).json({ error: "Content is empty" });
    }

    if (Array.from(normalizedContent).length > 4000) {
      return res.status(400).json({ error: "Content is too long" });
    }

    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const conversationResult = await client.query(
        ` 
    SELECT 
    c.conversation_id,
    c.conversation_type,
    c.user_a_id,
    c.user_b_id
    FROM conversations AS c
    JOIN conversation_participants AS cp
        ON c.conversation_id = cp.conversation_id
        WHERE 
            cp.user_id = $1 
            AND cp.conversation_id = $2 
            AND cp.left_at IS NULL
    FOR SHARE OF c, cp
    
      `,
        [userId, conversationId],
      );

      if (conversationResult.rows.length === 0) {
        await client.query("ROLLBACK");
        return res.status(404).json({
          error: "Conversation not found",
        });
      }

      const conversation = conversationResult.rows[0];

      // REMOVE WHEN IMPLEMENTING GROUP CHATS
      if (conversation.conversation_type === "group") {
        await client.query("ROLLBACK");
        return res.status(403).json({ error: "Group chats not available yet" });
      }

      const otherUserId =
        conversation.user_a_id === userId
          ? conversation.user_b_id
          : conversation.user_a_id;

      const friendshipExists = await client.query(
        `SELECT status
         FROM friend_requests
         WHERE (
           (sender_id = $1 AND receiver_id = $2)
           OR
           (sender_id = $2 AND receiver_id = $1)
         )
         AND status = 'accepted'
         FOR SHARE`,
        [userId, otherUserId],
      );

      if (friendshipExists.rows.length === 0) {
        await client.query("ROLLBACK");
        return res.status(403).json({
          error: "Must be friends to send messages",
        });
      }

      const insertedMessage = await client.query(
        `
        INSERT INTO messages (content, sender_id, conversation_id)
        VALUES ($1, $2, $3)
        RETURNING content, sender_id, time_sent, message_id, conversation_id
        `,
        [normalizedContent, userId, conversationId],
      );

      const savedRow = insertedMessage.rows[0];

      const newMessage = {
        messageId: savedRow.message_id,
        conversationId: savedRow.conversation_id,
        senderId: savedRow.sender_id,
        content: savedRow.content,
        timeSent: savedRow.time_sent,
        readAt: null,
      };

      await client.query("COMMIT");

      try {
        const io = req.app.get("io");

        io.to(`user:${userId}`)
          .to(`user:${otherUserId}`)
          .emit("message:new", newMessage);
      } catch (error) {
        console.error("Failed to broadcast message", error);
      }

      return res.status(201).json(newMessage);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error("Error creating message", error);
    res.status(500).json({ error: "Server error" });
  }
};

const markMessagesAsRead = async (req, res) => {
  try {
    const userId = req.userId;
    const conversationId = req.params.conversationId;
    const messageIds = req.body?.messageIds;

    if (typeof conversationId !== "string" || !uuidRegex.test(conversationId)) {
      return res.status(400).json({ error: "Invalid Conversation ID" });
    }

    if (!Array.isArray(messageIds)) {
      return res.status(400).json({
        error: "messages are not an Array",
      });
    }

    if (messageIds.length > 100 || messageIds.length < 1) {
      return res
        .status(400)
        .json({ error: "Number of messages must be between 1 and 100" });
    }

    if (
      !messageIds.every(
        (message) => typeof message === "string" && uuidRegex.test(message),
      )
    ) {
      return res.status(400).json({
        error: "Invalid message Id provided",
      });
    }

    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const existingMember = await client.query(
        `
    SELECT 
    c.conversation_id,
    c.conversation_type,
    c.user_a_id,
    c.user_b_id
    FROM conversations AS c
    JOIN conversation_participants AS cp
        ON c.conversation_id = cp.conversation_id
        WHERE 
            cp.user_id = $1 
            AND cp.conversation_id = $2 
            AND cp.left_at IS NULL
            FOR SHARE OF c, cp`,
        [userId, conversationId],
      );

      if (existingMember.rows.length === 0) {
        await client.query("ROLLBACK");
        return res.status(404).json({
          error: "Conversation Member Not Found",
        });
      }

      const insertedReadMessage = await client.query(
        `
        INSERT INTO message_receipts (message_id, conversation_id, user_id)
        SELECT 
        m.message_id, m.conversation_id, $3
        FROM messages AS m
        WHERE message_id = ANY($1::uuid[])
        AND m.conversation_id = $2
        AND m.sender_id <> $3
        ON CONFLICT            
            (message_id, user_id)          
        DO NOTHING
        RETURNING message_id, read_at
        `,
        [messageIds, conversationId, userId],
      );

      const markedCount = insertedReadMessage.rowCount;

      const receipts = insertedReadMessage.rows.map((message) => {
        return { messageId: message.message_id, readAt: message.read_at };
      });

      const conversation = existingMember.rows[0];

      const otherUserId =
        conversation.user_a_id === userId
          ? conversation.user_b_id
          : conversation.user_a_id;

      await client.query("COMMIT");

      try {
        if (
          conversation.conversation_type === "direct" &&
          receipts.length > 0
        ) {
          const io = req.app.get("io");

          io.to(`user:${userId}`)
            .to(`user:${otherUserId}`)
            .emit("message:read", {
              conversationId,
              readerId: userId,
              receipts,
            });
        }
      } catch (error) {
        console.error("Failed to broadcast read receipts", error);
      }
      return res.status(200).json({ markedCount });
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error("Error reading messages", error);
    res.status(500).json({ error: "Server error" });
  }
};

module.exports = { getMessages, sendMessage, markMessagesAsRead };

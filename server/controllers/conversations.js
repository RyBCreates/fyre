const pool = require("../db/pool");

const getConversations = async (req, res) => {
  try {
    const userId = req.userId;

    const conversationResult = await pool.query(
      ` 
    SELECT 
    c.conversation_id, 
    c.conversation_type, 
    c.created_at, 
    c.title, 
    u.display_name, 
    u.id AS other_user_id,
    latest_message.content AS last_message,
    latest_message.time_sent AS last_message_at,
    unread_messages.unread_count
    FROM conversations AS c
    JOIN conversation_participants AS cp
        ON c.conversation_id = cp.conversation_id
    LEFT JOIN users AS u
        ON u.id = CASE   
        WHEN c.user_a_id = $1 THEN c.user_b_id
        WHEN c.user_b_id = $1 THEN c.user_a_id
        ELSE NULL
    END
    LEFT JOIN LATERAL (
    SELECT 
        m.time_sent,
        m.content
    FROM messages AS m
    WHERE c.conversation_id = m.conversation_id
    ORDER BY m.time_sent DESC, m.message_id DESC
    LIMIT 1
    ) AS latest_message ON TRUE
    LEFT JOIN LATERAL (
    SELECT COUNT(*) AS unread_count
    FROM messages AS m
    LEFT JOIN message_receipts AS mr
        ON m.message_id = mr.message_id
        AND mr.user_id = $1
    WHERE mr.message_id IS NULL
        AND m.conversation_id = c.conversation_id
        AND m.sender_id <> $1
    ) AS unread_messages ON TRUE
    WHERE cp.user_id = $1 AND cp.left_at IS NULL
    ORDER BY 
        COALESCE(latest_message.time_sent, c.created_at) DESC,
        c.conversation_id DESC
      `,
      [userId],
    );

    const conversations = conversationResult.rows.map((conversation) => {
      return {
        conversationId: conversation.conversation_id,
        conversationType: conversation.conversation_type,
        title: conversation.title,
        otherUserId: conversation.other_user_id,
        displayName: conversation.display_name,
        createdAt: conversation.created_at,
        lastMessage: conversation.last_message,
        lastMessageAt: conversation.last_message_at,
        unreadCount: Number(conversation.unread_count),
      };
    });
    return res.status(200).json(conversations);
  } catch (error) {
    console.error("Error getting conversations", error);
    res.status(500).json({ error: "Server error" });
  }
};

const getOrCreateDirectConversation = async (req, res) => {
  try {
    const userId = req.userId;
    const receiverId = req.body?.receiverId;

    if (typeof receiverId !== "string") {
      return res.status(400).json({
        error: "Id is not a string",
      });
    }

    const normalizedReceiverId = receiverId.trim();

    if (normalizedReceiverId === "") {
      return res.status(400).json({
        error: "Invalid Receiver ID",
      });
    }

    if (userId === normalizedReceiverId) {
      return res.status(400).json({
        error: "Cannot start conversation with yourself",
      });
    }

    const existingRecipient = await pool.query(
      "SELECT id FROM users WHERE id = $1",
      [normalizedReceiverId],
    );

    if (existingRecipient.rows.length === 0) {
      return res.status(404).json({
        error: "Recipient not found",
      });
    }

    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const existingFriendship = await client.query(
        `SELECT status
         FROM friend_requests
         WHERE (
           (sender_id = $1 AND receiver_id = $2)
           OR
           (sender_id = $2 AND receiver_id = $1)
         )
         AND status = 'accepted'
         FOR SHARE`,
        [userId, normalizedReceiverId],
      );

      if (existingFriendship.rows.length === 0) {
        await client.query("ROLLBACK");

        return res.status(403).json({
          error: "Must be friends to start a conversation",
        });
      }

      const result = await client.query(
        `INSERT INTO conversations (user_a_id, user_b_id)
         VALUES ($1, $2)
         ON CONFLICT (
           (LEAST(user_a_id, user_b_id)),
           (GREATEST(user_a_id, user_b_id))
         )
         WHERE conversation_type = 'direct'
         DO NOTHING
         RETURNING conversation_id, conversation_type, created_at`,
        [userId, normalizedReceiverId],
      );

      if (result.rows.length === 0) {
        const existingDirectConversation = await client.query(
          `SELECT conversation_id, conversation_type, created_at
           FROM conversations
           WHERE (
             (user_a_id = $1 AND user_b_id = $2)
             OR
             (user_a_id = $2 AND user_b_id = $1)
           )
           AND conversation_type = 'direct'`,
          [userId, normalizedReceiverId],
        );

        if (existingDirectConversation.rows.length === 0) {
          throw new Error("Existing conversation could not be found");
        }

        const savedRow = existingDirectConversation.rows[0];

        const existingConversation = {
          conversationId: savedRow.conversation_id,
          conversationType: savedRow.conversation_type,
          createdAt: savedRow.created_at,
        };

        await client.query("COMMIT");

        return res.status(200).json(existingConversation);
      }

      const savedRow = result.rows[0];

      await client.query(
        `INSERT INTO conversation_participants (conversation_id, user_id)
         VALUES ($1, $2), ($1, $3)`,
        [savedRow.conversation_id, userId, normalizedReceiverId],
      );

      const newConversation = {
        conversationId: savedRow.conversation_id,
        conversationType: savedRow.conversation_type,
        createdAt: savedRow.created_at,
      };

      await client.query("COMMIT");

      return res.status(201).json(newConversation);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error("Error creating conversation", error);
    return res.status(500).json({ error: "Server error" });
  }
};
module.exports = { getConversations, getOrCreateDirectConversation };

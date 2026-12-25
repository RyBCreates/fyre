const pool = require("../db/pool");

const sendFriendRequest = async (req, res) => {
  try {
    const senderId = req.userId;
    const receiverId = req.body?.receiverId;

    if (typeof receiverId !== "string") {
      return res.status(400).json({
        error: "Id is not a string",
      });
    }
    const normalizedReceiverId = receiverId.trim();

    if (normalizedReceiverId === "") {
      return res.status(400).json({ error: "Invalid Receiver ID" });
    }
    if (senderId === normalizedReceiverId) {
      return res.status(400).json({ error: "Same ID for receiver and sender" });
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

    const existingRequest = await pool.query(
      "SELECT friend_requests.* FROM friend_requests WHERE (sender_id = $1 AND receiver_id = $2) OR (sender_id = $2 AND receiver_id = $1)",
      [senderId, normalizedReceiverId],
    );

    if (existingRequest.rows.length > 0) {
      const relationship = existingRequest.rows[0];

      if (
        relationship.receiver_id === senderId &&
        relationship.status === "declined"
      ) {
        const reconsideredRequest = await pool.query(
          "UPDATE friend_requests SET sender_id = $1, receiver_id = $2, status = 'pending', created_at = NOW() WHERE sender_id = $2 AND receiver_id = $1 AND status = 'declined' RETURNING status, created_at",
          [senderId, normalizedReceiverId],
        );

        if (reconsideredRequest.rows.length === 0) {
          return res.status(409).json({ error: "Request already exists" });
        }
        const reconsideredFriendRequest = {
          status: reconsideredRequest.rows[0].status,
          createdAt: reconsideredRequest.rows[0].created_at,
        };
        return res.status(201).json(reconsideredFriendRequest);
      }

      return res.status(409).json({ error: "Request already exists" });
    }

    const result = await pool.query(
      "INSERT INTO friend_requests (sender_id, receiver_id) VALUES ($1, $2) RETURNING status, created_at",
      [senderId, normalizedReceiverId],
    );

    const friendRequest = {
      status: result.rows[0].status,
      createdAt: result.rows[0].created_at,
    };
    res.status(201).json(friendRequest);
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        error: "Request already exists",
      });
    }

    console.error("Error sending friend request", error);
    res.status(500).json({ error: "Server error" });
  }
};

const acceptFriendRequest = async (req, res) => {
  try {
    const userId = req.userId;
    const senderId = req.params?.senderId;

    if (typeof senderId !== "string") {
      return res.status(400).json({
        error: "Id is not a string",
      });
    }

    const normalizedSenderId = senderId.trim();

    if (!normalizedSenderId) {
      return res.status(400).json({ error: "Sender Id is invalid or missing" });
    }

    const result = await pool.query(
      "UPDATE friend_requests SET status = 'accepted' WHERE (sender_id = $1 AND receiver_id = $2) AND (status = 'pending') RETURNING status, created_at",
      [normalizedSenderId, userId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Request not found" });
    }

    const acceptedFriendRequest = {
      status: result.rows[0].status,
      createdAt: result.rows[0].created_at,
    };

    res.status(200).json(acceptedFriendRequest);
  } catch (error) {
    console.error("Error accepting friend request", error);
    res.status(500).json({ error: "Server error" });
  }
};

const getFriendRequests = async (req, res) => {
  try {
    const userId = req.userId;

    const result = await pool.query(
      `
      SELECT
            fr.*,
            u.display_name
        FROM friend_requests AS fr
        JOIN users AS u
            ON u.id = fr.sender_id
        WHERE (fr.receiver_id = $1) AND (fr.status = 'pending')
    `,
      [userId],
    );

    const friendRequests = result.rows.map((row) => {
      return {
        senderId: row.sender_id,
        status: row.status,
        createdAt: row.created_at,
        senderDisplayName: row.display_name,
      };
    });

    res.status(200).json(friendRequests);
  } catch (error) {
    console.error("Error getting friend requests", error);
    res.status(500).json({ error: "Server error" });
  }
};

const getFriendsList = async (req, res) => {
  try {
    const userId = req.userId;

    const result = await pool.query(
      `
      SELECT
            u.display_name,
            u.id AS friend_id
        FROM friend_requests AS fr
        JOIN users AS u
            ON (fr.sender_id = $1 AND u.id = fr.receiver_id) OR (fr.receiver_id = $1 AND u.id = fr.sender_id)
        WHERE fr.status = 'accepted'
    `,
      [userId],
    );

    const currentFriends = result.rows.map((row) => {
      return {
        userId: row.friend_id,
        displayName: row.display_name,
      };
    });

    res.status(200).json(currentFriends);
  } catch (error) {
    console.error("Error getting friends", error);
    res.status(500).json({ error: "Server error" });
  }
};

const declineFriendRequest = async (req, res) => {
  try {
    const userId = req.userId;
    const senderId = req.params?.senderId;

    if (typeof senderId !== "string") {
      return res.status(400).json({
        error: "Id is not a string",
      });
    }

    const normalizedSenderId = senderId.trim();

    if (!normalizedSenderId) {
      return res.status(400).json({ error: "Sender Id is invalid or missing" });
    }

    const result = await pool.query(
      "UPDATE friend_requests SET status = 'declined' WHERE (sender_id = $1 AND receiver_id = $2) AND (status = 'pending') RETURNING status, created_at",
      [normalizedSenderId, userId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Request not found" });
    }

    const declinedFriendRequest = {
      status: result.rows[0].status,
      createdAt: result.rows[0].created_at,
    };

    res.status(200).json(declinedFriendRequest);
  } catch (error) {
    console.error("Error declining friend request", error);
    res.status(500).json({ error: "Server error" });
  }
};

const removeFriend = async (req, res) => {
  try {
    const userId = req.userId;
    const friendId = req.params?.friendId;

    if (typeof friendId !== "string") {
      return res.status(400).json({
        error: "Id is not a string",
      });
    }

    const normalizedFriendId = friendId.trim();

    if (!normalizedFriendId) {
      return res.status(400).json({ error: "Friend Id is invalid or missing" });
    }
    const result = await pool.query(
      "DELETE FROM friend_requests WHERE ((sender_id = $1 AND receiver_id = $2) OR (sender_id = $2 AND receiver_id = $1)) AND (status = 'accepted') RETURNING sender_id, receiver_id",
      [normalizedFriendId, userId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Request not found" });
    }

    return res.sendStatus(204);
  } catch (error) {
    console.error("Error removing friend", error);
    res.status(500).json({ error: "Server error" });
  }
};

const cancelFriendRequest = async (req, res) => {
  try {
    const userId = req.userId;
    const receiverId = req.params?.receiverId;

    if (typeof receiverId !== "string") {
      return res.status(400).json({
        error: "Id is not a string",
      });
    }
    const normalizedReceiverId = receiverId.trim();

    if (normalizedReceiverId === "") {
      return res.status(400).json({ error: "Invalid Receiver ID" });
    }

    const result = await pool.query(
      "DELETE FROM friend_requests WHERE sender_id = $2 AND receiver_id = $1 AND status = 'pending' RETURNING sender_id, receiver_id",
      [normalizedReceiverId, userId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Request not found" });
    }

    return res.sendStatus(204);
  } catch (error) {
    console.error("Error cancelling friend request", error);
    res.status(500).json({ error: "Server error" });
  }
};

const getRelationshipStatus = async (req, res) => {
  try {
    const userId = req.userId;
    const runnerId = req.params?.runnerId;

    if (typeof runnerId !== "string") {
      return res.status(400).json({
        error: "Id is not a string",
      });
    }
    const normalizedRunnerId = runnerId.trim();

    if (normalizedRunnerId === "") {
      return res.status(400).json({ error: "Invalid Runner ID" });
    }

    if (normalizedRunnerId === userId) {
      return res.status(400).json({ error: "Same Id provided for both" });
    }

    const existingRunner = await pool.query(
      "SELECT id FROM users WHERE id = $1",
      [normalizedRunnerId],
    );

    if (existingRunner.rows.length === 0) {
      return res.status(404).json({
        error: "Runner not found",
      });
    }

    const result = await pool.query(
      "SELECT friend_requests.* FROM friend_requests WHERE (sender_id = $1 AND receiver_id = $2) OR (sender_id = $2 AND receiver_id = $1)",
      [userId, normalizedRunnerId],
    );

    if (result.rows.length === 0) {
      return res.status(200).json({ relationship: "none" });
    }
    const relationship = result.rows[0];

    if (relationship.status === "pending") {
      return res.status(200).json({
        relationship:
          relationship.sender_id === userId
            ? "outgoingPending"
            : "incomingPending",
      });
    }

    if (relationship.status === "declined") {
      return res.status(200).json({
        relationship:
          relationship.sender_id === userId ? "unavailable" : "canReconsider",
      });
    }

    if (relationship.status === "accepted") {
      return res.status(200).json({
        relationship: "friends",
      });
    }

    throw new Error("Unexpected relationship status");
  } catch (error) {
    console.error("Error getting friend relationship", error);
    res.status(500).json({ error: "Server error" });
  }
};

module.exports = {
  sendFriendRequest,
  acceptFriendRequest,
  getFriendRequests,
  getFriendsList,
  declineFriendRequest,
  removeFriend,
  cancelFriendRequest,
  getRelationshipStatus,
};

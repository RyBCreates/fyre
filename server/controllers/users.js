const pool = require("../db/pool");

const getPublicProfile = async (req, res) => {
  try {
    const userId = req.params.userId;

    const result = await pool.query(
      `
SELECT
  id,
  display_name,
  created_at
FROM users
WHERE id = $1;
`,
      [userId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User does not exist" });
    }

    const publicProfile = {
      userId: result.rows[0].id,
      displayName: result.rows[0].display_name,
      createdAt: result.rows[0].created_at,
    };

    res.status(200).json(publicProfile);
  } catch (error) {
    console.error("Error getting user info", error);
    res.status(500).json({ error: "Server error" });
  }
};

module.exports = { getPublicProfile };

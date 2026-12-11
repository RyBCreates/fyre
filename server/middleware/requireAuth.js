const { createHash } = require("node:crypto");
const pool = require("../db/pool");

const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.get("Authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Unauthorized User" });
    }

    const token = authHeader.slice(7);

    if (!token) {
      return res.status(401).json({
        error: "Unauthorized user",
      });
    }

    const tokenHash = createHash("sha256").update(token).digest("hex");
    const result = await pool.query(
      `
      SELECT
      u.id,
      u.display_name,
      u.email
            FROM sessions AS s
            JOIN users AS u ON u.id = s.user_id
            WHERE s.token_hash = $1
            AND s.expires_at > NOW()
    `,
      [tokenHash],
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        error: "User not authorized",
      });
    }
    req.userId = result.rows[0].id;
    return next();
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

module.exports = { requireAuth };

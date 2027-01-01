const { createHash } = require("node:crypto");
const pool = require("../db/pool");

const authenticateSessionToken = async (token) => {
  if (typeof token !== "string" || !token) {
    return null;
  }

  const tokenHash = createHash("sha256").update(token).digest("hex");

  const result = await pool.query(
    `
    SELECT u.id
    FROM sessions AS s
    JOIN users AS u ON u.id = s.user_id
    WHERE s.token_hash = $1
    AND s.expires_at > NOW()
    `,
    [tokenHash],
  );

  return result.rows[0]?.id ?? null;
};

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
    const userId = await authenticateSessionToken(token);

    if (!userId) {
      return res.status(401).json({
        error: "User not authorized",
      });
    }

    req.userId = userId;
    return next();
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

module.exports = { requireAuth, authenticateSessionToken };

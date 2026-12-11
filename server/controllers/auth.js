const { randomUUID, randomBytes, createHash } = require("node:crypto");
const argon2 = require("argon2");
const pool = require("../db/pool");

const registerUser = async (req, res) => {
  try {
    if (req.body == null) {
      return res.status(400).json({
        error: "Missing data in request",
      });
    }

    const { displayName, email, password } = req.body;

    if (typeof displayName !== "string") {
      return res
        .status(400)
        .json({ error: "Display Name must be a valid string" });
    }
    if (displayName.trim() === "") {
      return res.status(400).json({
        error: "Username must not be blank",
      });
    }
    if (displayName.length < 4 || displayName.length > 24) {
      return res.status(400).json({
        error: "Display name must be between 4 and 24 characters",
      });
    }

    if (typeof email !== "string") {
      return res.status(400).json({ error: "Email must be a valid string" });
    }
    if (email.trim() === "") {
      return res.status(400).json({
        error: "User email must not be blank",
      });
    }
    if (email.length < 8 || email.length > 64) {
      return res.status(400).json({
        error: "email must be between 8 and 64 characters",
      });
    }

    if (typeof password !== "string") {
      return res.status(400).json({ error: "Password must be a valid string" });
    }
    if (password.trim() === "") {
      return res.status(400).json({
        error: "User password must not be blank",
      });
    }
    if (password.length < 8 || password.length > 64) {
      return res.status(400).json({
        error: "password must be between 8 and 64 characters",
      });
    }

    const userId = randomUUID();

    const passwordHash = await argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 19456,
      timeCost: 2,
      parallelism: 1,
    });

    const result = await pool.query(
      "INSERT INTO users (id, display_name, email, password_hash) VALUES ($1, $2, $3, $4) RETURNING id, display_name, email, created_at",
      [userId, displayName.trim(), email, passwordHash],
    );

    const registeredUser = {
      userId: result.rows[0].id,
      displayName: result.rows[0].display_name,
      email: result.rows[0].email,
    };

    res.status(201).json(registeredUser);
  } catch (error) {
    console.error("Error registering User", error);

    if (error.code === "23505") {
      return res.status(409).json({
        error: "User already exists",
      });
    }
    res.status(500).json({ error: "Server error" });
  }
};

const loginUser = async (req, res) => {
  try {
    if (req.body == null) {
      return res.status(400).json({
        error: "Missing data in request",
      });
    }
    const { email, password } = req.body;

    if (typeof email !== "string" || email.trim() === "") {
      return res.status(400).json({
        error: "Invalid or missing email",
      });
    }
    if (typeof password !== "string" || password.trim() === "") {
      return res.status(400).json({
        error: "Invalid or missing password",
      });
    }

    const result = await pool.query(
      `
      SELECT
            id, display_name, email, password_hash
        FROM users
        WHERE LOWER(email) = LOWER($1)
    `,
      [email],
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        error: "User not authorized",
      });
    }

    const hashedPassword = result.rows[0].password_hash;

    if (!hashedPassword) {
      return res.status(401).json({
        error: "User not authorized",
      });
    }

    const verifiedPassword = await argon2.verify(hashedPassword, password);

    if (!verifiedPassword) {
      return res.status(401).json({
        error: "User not authorized",
      });
    }
    const token = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(token).digest("hex");

    await pool.query(
      `
      INSERT INTO sessions (user_id, token_hash) 
      VALUES ($1, $2)
      ON CONFLICT (user_id)
      DO UPDATE SET 
      token_hash = EXCLUDED.token_hash,
      created_at = NOW(),
      expires_at = (NOW() + INTERVAL '60 days')

    `,
      [result.rows[0].id, tokenHash],
    );

    const existingUser = {
      userId: result.rows[0].id,
      displayName: result.rows[0].display_name,
      email: result.rows[0].email,
      token,
    };

    res.status(200).json(existingUser);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

const getCurrentUser = async (req, res) => {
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

    const currentUser = {
      userId: result.rows[0].id,
      displayName: result.rows[0].display_name,
      email: result.rows[0].email,
    };

    res.status(200).json(currentUser);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

const logoutUser = async (req, res) => {
  try {
    const authHeader = req.get("Authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Unauthorized user" });
    }

    const token = authHeader.slice(7);

    if (!token) {
      return res.status(401).json({ error: "Unauthorized user" });
    }

    const tokenHash = createHash("sha256").update(token).digest("hex");

    const result = await pool.query(
      `
      DELETE FROM sessions
      WHERE token_hash = $1
      RETURNING user_id
      `,
      [tokenHash],
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Invalid session" });
    }

    return res.sendStatus(204);
  } catch (error) {
    console.error("Logout failed", error);
    return res.status(500).json({ error: "Server error" });
  }
};

module.exports = { registerUser, loginUser, getCurrentUser, logoutUser };

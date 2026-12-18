const pool = require("../db/pool");
const { randomUUID } = require("node:crypto");
const formatRun = require("../utils/formatRun");

const getRuns = async (req, res) => {
  try {
    const userId = req.userId;
    const offset = Number(req.query.offset ?? 0);
    const difficulty = req.query.difficulty ?? null;

    const validDifficulties = ["beginner", "intermediate", "advanced"];

    if (
      difficulty !== null &&
      (typeof difficulty !== "string" ||
        !validDifficulties.includes(difficulty))
    ) {
      return res.status(400).json({ error: "Difficulty not recognized" });
    }

    if (!Number.isSafeInteger(offset) || offset < 0) {
      return res.status(400).json({
        error: "Offset must be a non-negative integer",
      });
    }
    const result = await pool.query(
      `
      SELECT
            run_events.*,
            host.display_name AS host_display_name,
        COUNT(run_attendees.user_id) AS attendee_count,
        EXISTS (
            SELECT 1
            FROM run_attendees
            WHERE run_attendees.run_event_id = run_events.id
            AND run_attendees.user_id = $1
        ) AS is_joined
        FROM run_events
        LEFT JOIN run_attendees
            ON run_events.id = run_attendees.run_event_id
        LEFT JOIN users AS host
            ON host.id = run_events.host_user_id
        WHERE starts_at > NOW()
        AND ($2::text IS NULL OR run_events.difficulty = $2)
        GROUP BY
            run_events.id,
            host.display_name
        ORDER BY run_events.starts_at ASC, run_events.id ASC
        LIMIT 10 OFFSET $3;
    `,
      [userId, difficulty, offset],
    );
    const formattedRuns = result.rows.map(formatRun);
    res.json(formattedRuns);
  } catch (error) {
    console.error(
      "There was an error getting the runs from the database",
      error,
    );
    res.status(500).json({ error: "Database error" });
  }
};

const createRunEvent = async (req, res) => {
  try {
    if (req.body == null) {
      return res.status(400).json({
        error: "Missing data in request",
      });
    }
    const newId = randomUUID();
    const { title, startLocation, distanceMiles, difficulty, startsAt } =
      req.body;

    const userId = req.userId;

    if (typeof title !== "string") {
      return res.status(400).json({
        error: "Title must be a string",
      });
    }
    if (title.trim() === "") {
      return res.status(400).json({
        error: "Title must not be blank",
      });
    }
    if (typeof startLocation !== "string") {
      return res.status(400).json({
        error: "Location must be a string",
      });
    }
    if (startLocation.trim() === "") {
      return res.status(400).json({
        error: "Location must not be blank",
      });
    }
    if (typeof distanceMiles !== "number") {
      return res.status(400).json({
        error: "Distance must be a number",
      });
    }
    if (!Number.isFinite(distanceMiles) || distanceMiles <= 0) {
      return res.status(400).json({
        error: "Distance must be a positive number",
      });
    }
    const allowedDifficulties = ["beginner", "intermediate", "advanced"];
    if (!allowedDifficulties.includes(difficulty)) {
      return res.status(400).json({
        error: "Difficulty must be 'beginner', 'intermediate', or 'advanced'",
      });
    }
    if (typeof startsAt !== "string") {
      return res.status(400).json({
        error: "Date is not a string",
      });
    }

    const startDate = new Date(startsAt);
    if (!Number.isFinite(startDate.getTime())) {
      return res.status(400).json({
        error: "Invalid date format",
      });
    }
    if (startDate.getTime() <= Date.now()) {
      return res.status(400).json({
        error: "Date must be in the future",
      });
    }
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      const result = await client.query(
        "INSERT INTO run_events (id, title, start_location, distance_miles, difficulty, starts_at, host_user_id) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *",
        [
          newId,
          title.trim(),
          startLocation.trim(),
          distanceMiles,
          difficulty,
          startDate.toISOString(),
          userId,
        ],
      );

      await client.query(
        `INSERT INTO run_attendees (user_id, run_event_id)
   VALUES ($1, $2)`,
        [userId, newId],
      );

      await client.query("COMMIT");

      const savedRow = result.rows[0];
      const createdRun = formatRun({
        ...savedRow,
        attendee_count: 1,
        is_joined: true,
      });
      res.status(201).json(createdRun);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error("Error posting run to Database", error);
    res.status(500).json({ error: "Server error" });
  }
};

const joinRunEvent = async (req, res) => {
  try {
    const userId = req.userId;
    const runId = req.params.runId;
    await pool.query(
      "INSERT INTO run_attendees (user_id, run_event_id) VALUES ($1, $2);",
      [userId, runId],
    );

    res.status(201).json({
      message: "Successfully joined run",
    });
  } catch (error) {
    console.error("Error joining User to Run Event", error);
    if (error.code === "23503") {
      return res.status(404).json({
        error: "Run event does not exist",
      });
    }
    if (error.code === "23505") {
      return res.status(409).json({
        error: "User has already joined this run",
      });
    }
    res.status(500).json({ error: "Server Error" });
  }
};

const leaveRunEvent = async (req, res) => {
  try {
    const userId = req.userId;
    const runId = req.params.runId;
    const result = await pool.query(
      "DELETE FROM run_attendees WHERE user_id = $1 AND run_event_id = $2;",
      [userId, runId],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        error: "You are not attending this run",
      });
    }
    res.status(200).json({ message: "Successfully left run" });
  } catch (error) {
    console.error("Error leaving run", error);
    res.status(500).json({ error: "Server Error" });
  }
};

const getRunDetails = async (req, res) => {
  try {
    const runId = req.params.runId;
    const userId = req.userId;

    const result = await pool.query(
      `
      SELECT
          r.*,
          host.display_name AS host_display_name,
          (
          SELECT COUNT(*)
          FROM run_attendees
          WHERE run_event_id = r.id
          ) AS attendee_count,
      EXISTS (
          SELECT 1
          FROM run_attendees
          WHERE run_event_id = r.id
          AND user_id = $2
              ) AS is_joined
      FROM run_events AS r
      LEFT JOIN users AS host
          ON host.id = r.host_user_id
      WHERE r.id = $1;
    `,
      [runId, userId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Run does not exist",
      });
    }

    const attendeesResult = await pool.query(
      `
  SELECT
    u.id AS user_id,
    u.display_name
  FROM run_attendees AS a
  JOIN users AS u
    ON u.id = a.user_id
  WHERE a.run_event_id = $1
  ORDER BY u.display_name ASC;
  `,
      [runId],
    );

    const attendees = attendeesResult.rows.map((row) => ({
      userId: row.user_id,
      displayName: row.display_name,
    }));

    const event = formatRun(result.rows[0]);

    res.status(200).json({
      event,
      attendees,
    });
  } catch (error) {
    console.error(
      "There was an error getting the run details from the database",
      error,
    );
    res.status(500).json({ error: "Database error" });
  }
};

module.exports = {
  getRuns,
  createRunEvent,
  joinRunEvent,
  leaveRunEvent,
  getRunDetails,
};

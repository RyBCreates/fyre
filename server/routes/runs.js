const router = require("express").Router();

const { requireAuth } = require("../middleware/requireAuth");

const {
  getRuns,
  createRunEvent,
  joinRunEvent,
  leaveRunEvent,
} = require("../controllers/runs");

router.get("/", requireAuth, getRuns);
router.post("/", requireAuth, createRunEvent);
router.post("/:runId/join", requireAuth, joinRunEvent);
router.delete("/:runId/join", requireAuth, leaveRunEvent);

module.exports = router;

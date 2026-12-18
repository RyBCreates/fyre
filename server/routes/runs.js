const router = require("express").Router();

const { requireAuth } = require("../middleware/requireAuth");

const {
  getRuns,
  createRunEvent,
  joinRunEvent,
  leaveRunEvent,
  getRunDetails,
} = require("../controllers/runs");

router.get("/", requireAuth, getRuns);
router.get("/:runId", requireAuth, getRunDetails);
router.post("/", requireAuth, createRunEvent);
router.post("/:runId/join", requireAuth, joinRunEvent);
router.delete("/:runId/join", requireAuth, leaveRunEvent);

module.exports = router;

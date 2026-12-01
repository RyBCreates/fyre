const router = require("express").Router();

const {
  getRuns,
  createRunEvent,
  joinRunEvent,
  leaveRunEvent,
} = require("../controllers/runs");

router.get("/", getRuns);
router.post("/", createRunEvent);
router.post("/:runId/join", joinRunEvent);
router.delete("/:runId/join", leaveRunEvent);

module.exports = router;

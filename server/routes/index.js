const router = require("express").Router();

const healthRouter = require("./health");
const runsRouter = require("./runs");

router.use("/health", healthRouter);
router.use("/runs", runsRouter);

module.exports = router;

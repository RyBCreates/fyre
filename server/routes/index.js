const router = require("express").Router();

const healthRouter = require("./health");
const runsRouter = require("./runs");
const authRouter = require("./auth");

router.use("/health", healthRouter);
router.use("/runs", runsRouter);
router.use("/auth", authRouter);

module.exports = router;

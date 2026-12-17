const router = require("express").Router();

const healthRouter = require("./health");
const runsRouter = require("./runs");
const authRouter = require("./auth");
const usersRouter = require("./users");

router.use("/health", healthRouter);
router.use("/runs", runsRouter);
router.use("/auth", authRouter);
router.use("/users", usersRouter);

module.exports = router;

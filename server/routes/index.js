const router = require("express").Router();

const healthRouter = require("./health");
const runsRouter = require("./runs");
const authRouter = require("./auth");
const usersRouter = require("./users");
const friendsRouter = require("./friends");

router.use("/health", healthRouter);
router.use("/runs", runsRouter);
router.use("/auth", authRouter);
router.use("/users", usersRouter);
router.use("/friends", friendsRouter);

module.exports = router;

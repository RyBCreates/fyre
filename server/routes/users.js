const router = require("express").Router();

const { requireAuth } = require("../middleware/requireAuth");

const { getPublicProfile } = require("../controllers/users");

router.get("/:userId", requireAuth, getPublicProfile);

module.exports = router;

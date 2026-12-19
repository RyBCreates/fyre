const router = require("express").Router();

const {
  sendFriendRequest,
  acceptFriendRequest,
} = require("../controllers/friends");
const { requireAuth } = require("../middleware/requireAuth");

router.post("/request", requireAuth, sendFriendRequest);
router.patch("/requests/:senderId/accept", requireAuth, acceptFriendRequest);

module.exports = router;

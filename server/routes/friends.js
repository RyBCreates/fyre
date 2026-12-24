const router = require("express").Router();

const {
  sendFriendRequest,
  acceptFriendRequest,
  getFriendRequests,
  getFriendsList,
  declineFriendRequest,
  removeFriend,
} = require("../controllers/friends");
const { requireAuth } = require("../middleware/requireAuth");

router.get("/", requireAuth, getFriendsList);
router.get("/requests/incoming", requireAuth, getFriendRequests);
router.post("/request", requireAuth, sendFriendRequest);
router.patch("/requests/:senderId/accept", requireAuth, acceptFriendRequest);
router.patch("/requests/:senderId/decline", requireAuth, declineFriendRequest);
router.delete("/:friendId", requireAuth, removeFriend);

module.exports = router;

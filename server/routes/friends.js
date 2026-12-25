const router = require("express").Router();

const {
  sendFriendRequest,
  acceptFriendRequest,
  getFriendRequests,
  getFriendsList,
  declineFriendRequest,
  removeFriend,
  cancelFriendRequest,
  getRelationshipStatus,
} = require("../controllers/friends");
const { requireAuth } = require("../middleware/requireAuth");

router.get("/", requireAuth, getFriendsList);
router.get("/requests/incoming", requireAuth, getFriendRequests);
router.get("/relationships/:runnerId", requireAuth, getRelationshipStatus);
router.post("/request", requireAuth, sendFriendRequest);
router.patch("/requests/:senderId/accept", requireAuth, acceptFriendRequest);
router.patch("/requests/:senderId/decline", requireAuth, declineFriendRequest);
router.delete("/:friendId", requireAuth, removeFriend);
router.delete("/requests/:receiverId/cancel", requireAuth, cancelFriendRequest);

module.exports = router;

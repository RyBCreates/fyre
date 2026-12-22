const router = require("express").Router();

const {
  sendFriendRequest,
  acceptFriendRequest,
  getFriendRequests,
  getFriendsList,
} = require("../controllers/friends");
const { requireAuth } = require("../middleware/requireAuth");

router.get("/requests/incoming", requireAuth, getFriendRequests);
router.get("/", requireAuth, getFriendsList);
router.post("/request", requireAuth, sendFriendRequest);
router.patch("/requests/:senderId/accept", requireAuth, acceptFriendRequest);

module.exports = router;

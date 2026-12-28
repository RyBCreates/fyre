const router = require("express").Router();
const {
  getOrCreateDirectConversation,
  getConversations,
} = require("../controllers/conversations");
const {
  getMessages,
  sendMessage,
  markMessagesAsRead,
} = require("../controllers/messages");

const { requireAuth } = require("../middleware/requireAuth");

router.get("/", requireAuth, getConversations);
router.post("/direct", requireAuth, getOrCreateDirectConversation);

router.get("/:conversationId/messages", requireAuth, getMessages);
router.post("/:conversationId/messages", requireAuth, sendMessage);
router.post("/:conversationId/read", requireAuth, markMessagesAsRead);

module.exports = router;

// backend/routes/chatRoutes.js
const express = require("express");
const { getChatMessages, sendMessage } = require("../controllers/chatController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Route to get all chat messages for a specific room
router.get("/:roomType/:roomId", protect, getChatMessages);

// Route to send a message in a chat room
router.post("/:roomType/:roomId", protect, sendMessage);

module.exports = router;

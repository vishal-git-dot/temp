// ✅ backend/controllers/chatController.js

const mongoose = require("mongoose");
const ChatMessage = require("../models/ChatMessage");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const normalizeRoomType = (roomType) => {
  const rt = String(roomType || "").toLowerCase().trim();
  if (rt === "patient" || rt === "appointment") return rt;
  return null;
};

/**
 * GET /api/chat/:roomType/:roomId
 * Get all messages for a room
 */
const getChatMessages = async (req, res) => {
  try {
    const { roomType, roomId } = req.params;

    const rt = normalizeRoomType(roomType);
    if (!rt) return res.status(400).json({ message: "Invalid roomType" });
    if (!isValidObjectId(roomId)) return res.status(400).json({ message: "Invalid roomId" });

    const messages = await ChatMessage.find({ roomType: rt, roomId })
      .sort({ createdAt: 1 })
      .populate("sender", "name role");

    return res.json(messages);
  } catch (err) {
    console.error("getChatMessages ERROR:", err);
    return res.status(500).json({ message: err.message || "Server error" });
  }
};

/**
 * POST /api/chat/:roomType/:roomId
 * Send a message to a room (REST fallback)
 * Body: { message: string }
 */
const sendChatMessage = async (req, res) => {
  try {
    const { roomType, roomId } = req.params;
    const { message } = req.body;

    const rt = normalizeRoomType(roomType);
    if (!rt) return res.status(400).json({ message: "Invalid roomType" });
    if (!isValidObjectId(roomId)) return res.status(400).json({ message: "Invalid roomId" });

    if (!req.user?._id) return res.status(401).json({ message: "Not authorized" });
    if (!message || !String(message).trim()) {
      return res.status(400).json({ message: "Message is required" });
    }

    const chatMessage = await ChatMessage.create({
      roomType: rt,
      roomId,
      sender: req.user._id,
      senderRole: req.user.role,
      message: String(message).trim(),
    });

    const populated = await ChatMessage.findById(chatMessage._id).populate(
      "sender",
      "name role"
    );

    // Note: realtime broadcasting is done in server.js socket handler (io.emit/room emit)
    return res.status(201).json(populated);
  } catch (err) {
    console.error("sendChatMessage ERROR:", err);
    return res.status(500).json({ message: err.message || "Server error" });
  }
};

/**
 * GET /api/chat/online-doctors
 * Returns doctors that are "online" (login-enabled users with role=doctor)
 * NOTE: This is a SIMPLE version based on a boolean flag in DB.
 * If you want true online presence, you’ll track socket connections in memory/Redis.
 */
const getOnlineDoctors = async (req, res) => {
  try {
    // We assume doctor login accounts exist in User collection (role=doctor)
    // and optionally have fields: isActive (true/false), isOnline (true/false)
    // If you don't have isOnline, you can still return all active doctors.
    const User = require("../models/User");

    const doctors = await User.find({
      role: "doctor",
      isActive: { $ne: false },
      // If you have isOnline in schema, uncomment the next line:
      // isOnline: true,
    })
      .select("_id name email role")
      .sort({ name: 1 });

    return res.json(doctors);
  } catch (err) {
    console.error("getOnlineDoctors ERROR:", err);
    return res.status(500).json({ message: err.message || "Server error" });
  }
};

module.exports = {
  getChatMessages,
  sendChatMessage,
  getOnlineDoctors,
};

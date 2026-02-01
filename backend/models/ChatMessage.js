// backend/models/ChatMessage.js
const mongoose = require("mongoose");

const chatMessageSchema = new mongoose.Schema(
  {
    // ✅ Which room the message belongs to
    roomType: {
      type: String,
      enum: ["patient", "appointment", "doctor"],
      required: true,
    },

    roomId: {
      type: String,
      required: true,
      index: true,
    },

    // ✅ Logged-in sender (doctor/staff/admin)
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null, // 👈 IMPORTANT (public users)
    },

    // ✅ Public / fallback sender info
    senderName: {
      type: String,
      default: "Guest",
    },

    senderRole: {
      type: String,
      enum: ["admin", "doctor", "staff", "patient", "guest"],
      default: "guest",
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ChatMessage", chatMessageSchema);

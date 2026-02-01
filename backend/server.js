// ✅ backend/server.js (UPDATED for Socket.IO + REST API)

const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const http = require("http");

const connectDB = require("./config/db");

// ✅ Chat model (make sure this file exists: backend/models/ChatMessage.js)
const ChatMessage = require("./models/ChatMessage");

dotenv.config();
connectDB();

const app = express();

// ✅ Create HTTP server (required for socket.io)
const server = http.createServer(app);

// ✅ Socket.IO server
const { Server } = require("socket.io");

// IMPORTANT:
// If you use Authorization: Bearer token headers (not cookies),
// set credentials:false to avoid wildcard+credentials browser conflicts.
const io = new Server(server, {
  cors: {
    origin: "*", // later restrict to Netlify domain
    methods: ["GET", "POST"],
    credentials: false,
  },
});

// ✅ Middleware
app.use(
  cors({
    origin: "*", // later restrict
    credentials: false,
  })
);
app.use(express.json());

// -------------------- ROUTES --------------------
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/patients", require("./routes/patientRoutes"));
app.use("/api/doctors", require("./routes/doctorRoutes"));
app.use("/api/staff", require("./routes/staffRoutes"));
app.use("/api/appointments", require("./routes/appointmentRoutes"));
app.use("/api/admin/users", require("./routes/adminUserRoutes"));
app.use("/api/dashboard", require("./routes/dashboardRoutes"));
app.use("/api/stats", require("./routes/statsRoutes"));
app.use("/api/public", require("./routes/publicRoutes"));

// ✅ Health check (useful for Render)
app.get("/api/health", (req, res) => {
  res.json({ ok: true, message: "API healthy" });
});

// ✅ REST endpoint: load chat history for a room
// roomType: "patient" | "appointment" | "doctor"
app.get("/api/chat/:roomType/:roomId", async (req, res) => {
  const { roomType, roomId } = req.params;

  const allowed = ["patient", "appointment", "doctor"];
  if (!allowed.includes(roomType)) {
    return res.status(400).json({ message: "Invalid roomType" });
  }

  try {
    const messages = await ChatMessage.find({ roomType, roomId })
      .populate("sender", "name role")
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Root test
app.get("/", (req, res) =>
  res.send("Hospital Patient Care Dashboard API running (Socket.IO enabled)")
);

// -------------------- SOCKET.IO --------------------
io.on("connection", (socket) => {
  console.log("✅ Socket connected:", socket.id);

  socket.on("joinRoom", ({ roomType, roomId }) => {
    const allowed = ["patient", "appointment", "doctor"];
    if (!roomType || !roomId || !allowed.includes(roomType)) return;

    const room = `${roomType}:${roomId}`;
    socket.join(room);
    console.log(`✅ Joined room: ${room}`);
  });

  socket.on("sendMessage", async ({ roomType, roomId, sender, message }) => {
    try {
      const allowed = ["patient", "appointment", "doctor"];
      if (!roomType || !roomId || !sender || !allowed.includes(roomType)) return;

      const clean = String(message || "").trim();
      if (!clean) return;

      const chatMessage = await ChatMessage.create({
        roomType,
        roomId,
        sender,
        message: clean,
      });

      const populated = await ChatMessage.findById(chatMessage._id).populate(
        "sender",
        "name role"
      );

      io.to(`${roomType}:${roomId}`).emit("newMessage", populated);
    } catch (err) {
      console.error("❌ sendMessage error:", err.message);
    }
  });

  socket.on("disconnect", () => {
    console.log("❌ Socket disconnected:", socket.id);
  });
});

// -------------------- 404 + ERROR HANDLERS (LAST) --------------------
app.use((req, res) => res.status(404).json({ message: "Route not found" }));

app.use((err, req, res, next) => {
  console.error("❌ Server error:", err);
  res.status(500).json({ message: err.message || "Server error" });
});

// ✅ Start server (use server.listen, not app.listen)
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));

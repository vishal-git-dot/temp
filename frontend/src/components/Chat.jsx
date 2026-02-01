import React, { useEffect, useMemo, useRef, useState } from "react";
import { Box, Typography, TextField, Button, Stack, CircularProgress } from "@mui/material";
import { useParams } from "react-router-dom";
import { io } from "socket.io-client";
import API from "../api/axios";

// Socket server URL (backend)
const SOCKET_SERVER_URL = process.env.REACT_APP_SOCKET_URL || "http://localhost:5000";

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

/**
 * Chat component
 *
 * Supports:
 * - props.roomType + props.roomId (best for dashboard doctor chat)
 * - fallback to URL params:
 *   - /chat/doctor/:doctorId
 *   - /dashboard/chat/doctor/:doctorId
 *   - /dashboard/chat/patient/:patientId
 *   - /dashboard/chat/appointment/:appointmentId
 *
 * Props:
 * - roomType: "doctor" | "patient" | "appointment"
 * - roomId: string
 * - isPublic: boolean (optional)
 */
export default function Chat({ roomType: roomTypeProp, roomId: roomIdProp, isPublic = false }) {
  const params = useParams();

  // Decide roomType + roomId
  const roomType = useMemo(() => {
    if (roomTypeProp) return roomTypeProp;
    if (params.doctorId) return "doctor";
    if (params.patientId) return "patient";
    if (params.appointmentId) return "appointment";
    return "doctor"; // safe default
  }, [roomTypeProp, params.doctorId, params.patientId, params.appointmentId]);

  const roomId = useMemo(() => {
    if (roomIdProp) return roomIdProp;
    return params.doctorId || params.patientId || params.appointmentId || "";
  }, [roomIdProp, params.doctorId, params.patientId, params.appointmentId]);

  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [joined, setJoined] = useState(false);

  const user = useMemo(() => getStoredUser(), []);
  const senderId = user?._id || "public";
  const senderRole = user?.role || (isPublic ? "patient" : "staff");
  const senderName = user?.name || (isPublic ? "Guest" : "User");

  // keep one socket per component instance
  const socketRef = useRef(null);

  // auto scroll
  const endRef = useRef(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!roomId) return;

    // Create socket instance (NOT global)
    const socket = io(SOCKET_SERVER_URL, {
      transports: ["websocket"],
      withCredentials: false,
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      // Join the room
      socket.emit("joinRoom", { roomType, roomId });
      setJoined(true);
    });

    socket.on("newMessage", (newMessage) => {
      setMessages((prev) => [...prev, newMessage]);
    });

    const fetchHistory = async () => {
      setLoading(true);
      try {
        const { data } = await API.get(`/chat/${roomType}/${roomId}`);
        setMessages(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error("Error fetching chat history:", e);
        // Don’t block UI; just show empty
        setMessages([]);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();

    // Cleanup
    return () => {
      try {
        socket.off("newMessage");
        socket.disconnect();
      } catch {
        // ignore
      }
      socketRef.current = null;
      setJoined(false);
    };
  }, [roomType, roomId]);

  const handleSendMessage = () => {
    const clean = String(message || "").trim();
    if (!clean) return;

    if (!socketRef.current) {
      alert("Socket not connected yet. Please try again.");
      return;
    }

    socketRef.current.emit("sendMessage", {
      roomType,
      roomId,
      sender: senderId,
      senderRole,
      senderName,
      message: clean,
    });

    setMessage("");
  };

  if (!roomId) {
    return (
      <Box sx={{ p: 2 }}>
        <Typography color="error">Chat room not found (missing roomId).</Typography>
      </Box>
    );
  }

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ padding: 2, maxWidth: 720, margin: "auto" }}>
      <Typography variant="h5" align="center" sx={{ mb: 1, fontWeight: 900 }}>
        Chat
      </Typography>

      <Typography variant="body2" align="center" color="text.secondary" sx={{ mb: 2 }}>
        Room: <b>{roomType}:{roomId}</b> • Status: {joined ? "Connected" : "Connecting..."} • You:{" "}
        {senderName} ({senderRole})
      </Typography>

      <Box
        sx={{
          border: "1px solid #ddd",
          padding: 2,
          height: "420px",
          overflowY: "auto",
          marginBottom: 2,
          borderRadius: 2,
          backgroundColor: "#fff",
        }}
      >
        {messages.length > 0 ? (
          messages.map((msg, index) => {
            const mine =
              (msg.sender && user?._id && String(msg.sender?._id || msg.sender) === String(user._id)) ||
              (msg.senderName && msg.senderName === senderName);

            return (
              <Box
                key={msg._id || index}
                sx={{
                  display: "flex",
                  justifyContent: mine ? "flex-end" : "flex-start",
                  mb: 1,
                }}
              >
                <Box
                  sx={{
                    maxWidth: "75%",
                    p: "10px 12px",
                    borderRadius: 2,
                    backgroundColor: mine ? "#e6f0ff" : "#f5f5f5",
                    border: "1px solid rgba(0,0,0,0.08)",
                  }}
                >
                  <Typography variant="caption" sx={{ fontWeight: 700 }} color="text.secondary">
                    {msg.sender?.name || msg.senderName || "User"} •{" "}
                    {(msg.sender?.role || msg.senderRole || "").toUpperCase()}
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 0.5 }}>
                    {msg.message}
                  </Typography>
                </Box>
              </Box>
            );
          })
        ) : (
          <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 4 }}>
            No messages yet.
          </Typography>
        )}
        <div ref={endRef} />
      </Box>

      <Stack direction="row" spacing={2}>
        <TextField
          variant="outlined"
          label="Type a message"
          fullWidth
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSendMessage();
          }}
        />
        <Button variant="contained" onClick={handleSendMessage} disabled={!joined}>
          Send
        </Button>
      </Stack>
    </Box>
  );
}

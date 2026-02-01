// frontend/src/pages/ChatPage.jsx
import React, { useEffect, useState } from "react";
import {
  Box,
  Container,
  Typography,
  Paper,
  Select,
  MenuItem,
  Button,
  CircularProgress,
  Stack,
} from "@mui/material";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";

export default function ChatPage() {
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchDoctors = async () => {
      setLoading(true);
      try {
        // IMPORTANT:
        // If /doctors/online is protected, it will fail for public users.
        // Recommended: create a public route: /public/doctors/online
        const { data } = await API.get("/public/doctors/online");
        setDoctors(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error(error);
        alert(error.response?.data?.message || "Error fetching doctors.");
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  const handleStartChat = () => {
    if (!selectedDoctor) {
      alert("Please select a doctor.");
      return;
    }

    // ✅ PUBLIC CHAT ROUTE (so patient won't get redirected to login)
    navigate(`/chat/doctor/${selectedDoctor}`);
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Paper elevation={3} sx={{ p: 4, borderRadius: 3 }}>
        <Typography variant="h4" align="center" sx={{ fontWeight: 900 }}>
          Chat with Doctor
        </Typography>

        <Stack spacing={3} sx={{ mt: 4 }}>
          <Typography variant="h6" color="text.secondary" align="center">
            Select an online doctor to start a chat
          </Typography>

          <Select
            fullWidth
            value={selectedDoctor}
            onChange={(e) => setSelectedDoctor(e.target.value)}
            displayEmpty
          >
            <MenuItem value="" disabled>
              Select a Doctor
            </MenuItem>

            {doctors.map((doctor) => (
              <MenuItem key={doctor._id} value={doctor._id}>
                {doctor.name} {doctor.specialty ? `- ${doctor.specialty}` : ""}
              </MenuItem>
            ))}
          </Select>

          <Button
            variant="contained"
            onClick={handleStartChat}
            fullWidth
            disabled={!selectedDoctor}
            sx={{ py: 1.2, fontWeight: 800 }}
          >
            Start Chat
          </Button>
        </Stack>
      </Paper>
    </Container>
  );
}

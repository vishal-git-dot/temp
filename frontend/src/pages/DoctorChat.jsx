import React, { useEffect, useMemo, useState } from "react";
import { Box, Typography, Paper, CircularProgress, Stack } from "@mui/material";
import API from "../api/axios";
import Chat from "../components/Chat";

function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

export default function DoctorChat() {
  const user = useMemo(() => getUser(), []);
  const [doctorProfile, setDoctorProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMyDoctor = async () => {
      try {
        const { data } = await API.get("/doctors/me");
        setDoctorProfile(data);
      } catch (e) {
        alert(e.response?.data?.message || "Failed to load doctor profile");
      } finally {
        setLoading(false);
      }
    };

    loadMyDoctor();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!doctorProfile) return null;

  return (
    <Box>
      <Paper variant="outlined" sx={{ p: 2, borderRadius: 3, mb: 2 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="h6" sx={{ fontWeight: 900 }}>
            Doctor Chat
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Logged in as: {user?.name || "Doctor"}
          </Typography>
        </Stack>

        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Room: <b>doctor:{doctorProfile._id}</b>
        </Typography>
      </Paper>

      {/* ✅ IMPORTANT: doctor side joins SAME roomType+roomId as public chat */}
      <Chat roomType="doctor" roomId={doctorProfile._id} />
    </Box>
  );
}

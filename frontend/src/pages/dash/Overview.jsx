import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Fade,
  useTheme,
} from "@mui/material";
import API from "../../api/axios";
import PeopleIcon from "@mui/icons-material/People";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import GroupsIcon from "@mui/icons-material/Groups";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import PendingActionsIcon from "@mui/icons-material/PendingActions";

/* ---------- Stat Card ---------- */
const StatCard = ({ title, value, icon }) => {
  const theme = useTheme();

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: 4,
        height: "100%",
        border: "1px solid",
        borderColor: "divider",
        backdropFilter: "blur(10px)",
        background:
          theme.palette.mode === "light"
            ? "rgba(255,255,255,0.85)"
            : "rgba(20,20,20,0.7)",
        transition: "all 0.25s ease",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: theme.shadows[6],
        },
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              bgcolor: "primary.main",
              color: "primary.contrastText",
            }}
          >
            {icon}
          </Box>

          <Typography
            variant="overline"
            color="text.secondary"
            sx={{ fontWeight: 600 }}
          >
            {title}
          </Typography>
        </Box>

        <Typography variant="h4" sx={{ fontWeight: 800 }}>
          {value}
        </Typography>
      </CardContent>
    </Card>
  );
};

/* ---------- Overview Page ---------- */
export default function Overview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const theme = useTheme();

  useEffect(() => {
    const loadStats = async () => {
      try {
        const { data } = await API.get("/stats/overview");
        setStats(data);
      } catch (e) {
        alert(e.response?.data?.message || "Failed to load dashboard stats");
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!stats) return null;

  return (
    <Fade in timeout={700}>
      <Box
        sx={{
          minHeight: "calc(100vh - 96px)",
          px: { xs: 1, md: 2 },
          py: { xs: 2, md: 3 },
          background:
            theme.palette.mode === "light"
              ? `
                linear-gradient(
                  rgba(255,255,255,0.92),
                  rgba(255,255,255,0.92)
                ),
                url("https://images.unsplash.com/photo-1586773860418-d37222d8fce3")
              `
              : `
                linear-gradient(
                  rgba(0,0,0,0.75),
                  rgba(0,0,0,0.75)
                ),
                url("https://images.unsplash.com/photo-1586773860418-d37222d8fce3")
              `,
          backgroundSize: "cover",
          backgroundPosition: "center",
          borderRadius: 3,
        }}
      >
        {/* Title */}
        <Typography
          variant="h5"
          sx={{
            fontWeight: 800,
            mb: 3,
            textAlign: "center",
          }}
        >
          Dashboard Overview
        </Typography>

        <Grid container spacing={3}>
          {/* ---------- Admin ---------- */}
          {stats.scope === "admin" && (
            <>
              <Grid item xs={12} md={4}>
                <StatCard
                  title="Total Patients"
                  value={stats.totalPatients}
                  icon={<PeopleIcon />}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <StatCard
                  title="Doctors"
                  value={stats.totalDoctors}
                  icon={<LocalHospitalIcon />}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <StatCard
                  title="Staff"
                  value={stats.totalStaff}
                  icon={<GroupsIcon />}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <StatCard
                  title="Today's Appointments"
                  value={stats.todayAppointments}
                  icon={<EventAvailableIcon />}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <StatCard
                  title="Pending Appointments"
                  value={stats.pendingAppointments}
                  icon={<PendingActionsIcon />}
                />
              </Grid>
            </>
          )}

          {/* ---------- Staff ---------- */}
          {stats.scope === "staff" && (
            <>
              <Grid item xs={12} md={6}>
                <StatCard
                  title="Today's Appointments"
                  value={stats.todayAppointments}
                  icon={<EventAvailableIcon />}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <StatCard
                  title="Pending Appointments"
                  value={stats.pendingAppointments}
                  icon={<PendingActionsIcon />}
                />
              </Grid>
            </>
          )}

          {/* ---------- Doctor ---------- */}
          {stats.scope === "doctor" && (
            <>
              <Grid item xs={12} md={4}>
                <StatCard
                  title="My Patients"
                  value={stats.myPatients}
                  icon={<PeopleIcon />}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <StatCard
                  title="Today's My Appointments"
                  value={stats.todayAppointments}
                  icon={<EventAvailableIcon />}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <StatCard
                  title="My Pending Appointments"
                  value={stats.pendingAppointments}
                  icon={<PendingActionsIcon />}
                />
              </Grid>
            </>
          )}
        </Grid>
      </Box>
    </Fade>
  );
}

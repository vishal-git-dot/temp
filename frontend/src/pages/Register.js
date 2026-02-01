import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Container,
  TextField,
  Button,
  Typography,
  Paper,
  MenuItem,
  CircularProgress,
  Stack,
  Divider,
  Alert,
} from "@mui/material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import API from "../api/axios";

const BG_URL =
  'url("https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1920&q=80")';

export default function Register() {
  const [show, setShow] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Role
  const [role, setRole] = useState("admin");
  const [adminExists, setAdminExists] = useState(false);

  // UI state
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const t = setTimeout(() => setShow(true), 50);
    return () => clearTimeout(t);
  }, []);

  // ✅ On load: check if admin exists
  useEffect(() => {
    (async () => {
      try {
        setChecking(true);
        const { data } = await API.get("/public/admin-exists"); // ✅ backend endpoint
        const exists = !!data?.adminExists;
        setAdminExists(exists);

        // If admin exists and user was on admin, force role away from admin
        if (exists) setRole("staff");
      } catch (e) {
        // If this fails, allow register but show warning
        console.error("ADMIN EXISTS CHECK FAILED:", e?.response?.data || e.message);
      } finally {
        setChecking(false);
      }
    })();
  }, []);

  const roleHelper = useMemo(() => {
    if (checking) return "Checking admin availability…";
    if (adminExists)
      return "Admin registration is disabled because an admin account already exists.";
    return "If you register as Admin first, you become the only admin (one-time).";
  }, [checking, adminExists]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      // Extra safety: block admin submit if admin already exists
      if (adminExists && role === "admin") {
        setErrorMsg("Registration unavailable: Admin already exists.");
        setLoading(false);
        return;
      }

      await API.post("/auth/register", { name, email, password, role });
      navigate("/login");
    } catch (error) {
      const msg = error.response?.data?.message || "Registration failed. Check console.";
      console.error("REGISTER ERROR:", error.response?.data || error.message);

      // Friendly message if backend blocks admin
      if (
        String(msg).toLowerCase().includes("admin") &&
        String(msg).toLowerCase().includes("exists")
      ) {
        setErrorMsg("Registration unavailable: Admin already exists.");
      } else {
        setErrorMsg(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Box
        sx={{
          minHeight: "calc(100vh - 64px)",
          display: "flex",
          alignItems: "center",
          py: 6,
          backgroundImage: (theme) =>
            theme.palette.mode === "light"
              ? `
                linear-gradient(rgba(255,255,255,0.92), rgba(255,255,255,0.92)),
                ${BG_URL}
              `
              : `
                linear-gradient(rgba(18,18,18,0.88), rgba(18,18,18,0.88)),
                ${BG_URL}
              `,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <Container
          maxWidth="sm"
          sx={{
            opacity: show ? 1 : 0,
            transform: show ? "translateY(0)" : "translateY(16px)",
            transition: "opacity 600ms ease, transform 600ms ease",
          }}
        >
          <Paper
            elevation={0}
            sx={{
              p: 4,
              borderRadius: 4,
              border: "1px solid",
              borderColor: "divider",
              backgroundColor: (theme) => theme.palette.background.paper,
            }}
          >
            <Box textAlign="center" sx={{ mb: 2 }}>
              <Typography variant="h4" sx={{ fontWeight: 900 }}>
                Register
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                Create your account to access the dashboard
              </Typography>
            </Box>

            {errorMsg && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {errorMsg}
              </Alert>
            )}

            {adminExists && (
              <Alert severity="info" sx={{ mb: 2 }}>
                An admin already exists. You can register as <b>Doctor</b> or <b>Staff</b>.
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit}>
              <Stack spacing={2}>
                <TextField
                  label="Full Name"
                  fullWidth
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />

                <TextField
                  label="Email"
                  fullWidth
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />

                <TextField
                  label="Password"
                  type="password"
                  fullWidth
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <TextField
                  select
                  label="Role"
                  fullWidth
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  helperText={roleHelper}
                >
                  <MenuItem value="admin" disabled={adminExists || checking}>
                    Admin {adminExists ? "(Unavailable)" : ""}
                  </MenuItem>
                  <MenuItem value="doctor">Doctor</MenuItem>
                  <MenuItem value="staff">Staff</MenuItem>
                </TextField>

                <Box sx={{ position: "relative" }}>
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    fullWidth
                    disabled={loading || (adminExists && role === "admin") || checking}
                    sx={{ py: 1.2, fontWeight: 800 }}
                  >
                    {checking ? "Checking..." : "Register"}
                  </Button>

                  {(loading || checking) && (
                    <CircularProgress
                      size={24}
                      sx={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        marginTop: "-12px",
                        marginLeft: "-12px",
                      }}
                    />
                  )}
                </Box>

                <Typography align="center" color="text.secondary">
                  Already have an account?{" "}
                  <Typography
                    component={RouterLink}
                    to="/login"
                    sx={{
                      textDecoration: "none",
                      fontWeight: 800,
                      color: "primary.main",
                      "&:hover": { textDecoration: "underline" },
                    }}
                  >
                    Login
                  </Typography>
                </Typography>

                <Typography align="center" color="text.secondary">
                  <Typography
                    component={RouterLink}
                    to="/"
                    sx={{
                      textDecoration: "none",
                      fontWeight: 700,
                      color: "text.primary",
                      "&:hover": { textDecoration: "underline" },
                    }}
                  >
                    Back to Home
                  </Typography>
                </Typography>
              </Stack>
            </Box>
          </Paper>
        </Container>
      </Box>

      {/* FOOTER */}
      <Box
        component="footer"
        sx={{
          borderTop: 1,
          borderColor: "divider",
          py: 3,
          backgroundColor: (theme) =>
            theme.palette.mode === "light" ? "#fafafa" : theme.palette.background.paper,
        }}
      >
        <Container maxWidth="lg">
          <Divider sx={{ mb: 2 }} />
          <Typography variant="body2" color="text.secondary" align="center">
            © {new Date().getFullYear()} Hospital Patient Care Dashboard • Built with MERN Stack •
            Secure & Scalable
          </Typography>
        </Container>
      </Box>
    </>
  );
}

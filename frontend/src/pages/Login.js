// ✅ frontend/src/pages/Login.jsx
import React, { useEffect, useState } from "react";
import {
  Box,
  Container,
  TextField,
  Button,
  Typography,
  Paper,
  CircularProgress,
  Stack,
  Divider,
  Snackbar,  // Add Snackbar for showing error messages
} from "@mui/material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import API from "../api/axios";

const BG_URL =
  'url("https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1920&q=80")';

export default function Login() {
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");  // State for error message
  const navigate = useNavigate();

  useEffect(() => {
    const t = setTimeout(() => setShow(true), 50);
    return () => clearTimeout(t);
  }, []);

  
const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);

  try {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    const { data } = await API.post("/auth/login", { email, password });

    // DEBUG ONCE:
    console.log("LOGIN RESPONSE:", data);

    if (!data?.token) {
      alert("Login succeeded but token is missing. Check backend /auth/login response.");
      return;
    }

    localStorage.setItem("token", data.token);
    localStorage.setItem(
      "user",
      JSON.stringify({
        _id: data._id,
        name: data.name,
        email: data.email,
        role: data.role,
      })
    );

    navigate("/dashboard");
  } catch (err) {
    alert(err.response?.data?.message || "Login failed");
  } finally {
    setLoading(false);
  }
};




  // Snackbar to show error message
  const handleCloseSnackbar = () => {
    setErrorMessage("");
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
              ? `linear-gradient(rgba(255,255,255,0.92), rgba(255,255,255,0.92)), ${BG_URL}`
              : `linear-gradient(rgba(18,18,18,0.88), rgba(18,18,18,0.88)), ${BG_URL}`,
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
                Login
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                Access your secure hospital dashboard
              </Typography>
            </Box>

            <Box component="form" onSubmit={handleSubmit}>
              <Stack spacing={2}>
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

                <Box sx={{ position: "relative" }}>
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    fullWidth
                    disabled={loading}
                    sx={{ py: 1.2, fontWeight: 800 }}
                  >
                    Login
                  </Button>

                  {loading && (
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
                  Don&apos;t have an account?{" "}
                  <Typography
                    component={RouterLink}
                    to="/register"
                    sx={{
                      textDecoration: "none",
                      fontWeight: 800,
                      color: "primary.main",
                      "&:hover": { textDecoration: "underline" },
                    }}
                  >
                    Register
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

      {/* Snackbar for login errors */}
      {errorMessage && (
        <Snackbar
          open={!!errorMessage}
          autoHideDuration={6000}
          onClose={handleCloseSnackbar}
          message={errorMessage}
        />
      )}
    </>
  );
}

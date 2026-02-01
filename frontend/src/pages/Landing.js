import React, { useEffect, useState } from "react";
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Stack,
  Divider,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

const BG_URL =
  'url("https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1920&q=80")';

export default function Landing() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShow(true), 50);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      {/* MAIN */}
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
          maxWidth="lg"
          sx={{
            opacity: show ? 1 : 0,
            transform: show ? "translateY(0)" : "translateY(16px)",
            transition: "opacity 600ms ease, transform 600ms ease",
          }}
        >
          {/* HERO */}
          <Box textAlign="center" sx={{ mb: 6 }}>
            <Typography
              variant="h3"
              sx={{ fontWeight: 900, mb: 2, letterSpacing: "-0.5px" }}
            >
              Hospital Patient Care Dashboard
            </Typography>

            <Typography
              variant="h6"
              color="text.secondary"
              sx={{ maxWidth: 720, mx: "auto", mb: 4 }}
            >
              A secure, role-based hospital management platform for administrators,
              doctors, and staff — built with the MERN Stack.
            </Typography>

            <Stack direction="row" spacing={2} justifyContent="center">
              <Button
                component={RouterLink}
                to="/login"
                variant="contained"
                size="large"
                sx={{ px: 4, py: 1.2 }}
              >
                Login
              </Button>

              <Button
                component={RouterLink}
                to="/register"
                variant="outlined"
                size="large"
                sx={{ px: 4, py: 1.2 }}
              >
                Register
              </Button>
            </Stack>
          </Box>

          {/* FEATURES: Secure Access centered on first row */}
          <Stack spacing={4} alignItems="center">
            {/* Row 1 */}
            <Grid container justifyContent="center">
              <Grid item xs={12} md={6}>
                <Card
                  elevation={0}
                  sx={{
                    borderRadius: 4,
                    border: "2px solid",
                    borderColor: "primary.main",
                    textAlign: "center",
                    px: 3,
                    py: 4,
                    background: (theme) =>
                      theme.palette.mode === "light"
                        ? "linear-gradient(180deg, rgba(25,118,210,0.08), rgba(25,118,210,0.02))"
                        : "linear-gradient(180deg, rgba(25,118,210,0.18), rgba(0,0,0,0.12))",
                    transition: "all 0.25s ease",
                    "&:hover": { transform: "translateY(-6px)", boxShadow: 8 },
                  }}
                >
                  <CardContent>
                    <Typography variant="h3" sx={{ mb: 1 }}>
                      🔐
                    </Typography>
                    <Typography variant="h5" sx={{ fontWeight: 900, mb: 1 }}>
                      Secure Access
                    </Typography>
                    <Typography color="text.secondary">
                      JWT authentication with strict role-based access for Admin,
                      Doctor, and Staff users.
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Row 2 */}
            <Grid container spacing={3} justifyContent="center">
              <Grid item xs={12} md={4}>
                <Card
                  elevation={0}
                  sx={{
                    height: "100%",
                    borderRadius: 4,
                    border: "1px solid",
                    borderColor: "divider",
                    textAlign: "center",
                    px: 2,
                    py: 4,
                    backgroundColor: (theme) => theme.palette.background.paper,
                    transition: "all 0.25s ease",
                    "&:hover": { transform: "translateY(-6px)", boxShadow: 6 },
                  }}
                >
                  <CardContent>
                    <Typography variant="h3" sx={{ mb: 1 }}>
                      📊
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>
                      Real-Time Dashboard
                    </Typography>
                    <Typography color="text.secondary">
                      Live overview of patients, appointments, and hospital operations.
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={4}>
                <Card
                  elevation={0}
                  sx={{
                    height: "100%",
                    borderRadius: 4,
                    border: "1px solid",
                    borderColor: "divider",
                    textAlign: "center",
                    px: 2,
                    py: 4,
                    backgroundColor: (theme) => theme.palette.background.paper,
                    transition: "all 0.25s ease",
                    "&:hover": { transform: "translateY(-6px)", boxShadow: 6 },
                  }}
                >
                  <CardContent>
                    <Typography variant="h3" sx={{ mb: 1 }}>
                      🩸
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>
                      Blood Bank Integration
                    </Typography>
                    <Typography color="text.secondary">
                      Direct access to official blood bank resources and availability.
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Stack>
        </Container>
      </Box>

      {/* CHAT BUBBLE */}
      <Box
        sx={{
          position: "fixed",
          bottom: 20,
          left: 20,
          backgroundColor: "primary.main",
          color: "white",
          borderRadius: "50%",
          padding: "10px",
          cursor: "pointer",
          boxShadow: 2,
        }}
        onClick={() => {
          window.location.href = "/chat"; // redirect to chat page
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 700 }}>💬</Typography>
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

// ✅ 1) Create: frontend/src/components/PublicNavbar.jsx
import React from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Tooltip,
} from "@mui/material";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";

export default function PublicNavbar({ mode, setMode }) {
  const location = useLocation();
  const toggleTheme = () => setMode(mode === "light" ? "dark" : "light");

  const isActive = (path) => location.pathname === path;

  return (
    <AppBar
      position="sticky"
      color="default"
      elevation={0}
      sx={{
        borderBottom: 1,
        borderColor: "divider",
        backdropFilter: "blur(8px)",
        backgroundColor: "background.paper",
      }}
    >
      <Toolbar sx={{ gap: 1 }}>
        <Typography
          variant="h6"
          component={RouterLink}
          to="/"
          sx={{ fontWeight: 900, textDecoration: "none", color: "inherit" }}
        >
          Hospital Dashboard
        </Typography>

        <Box sx={{ flexGrow: 1 }} />

        <Button
          component={RouterLink}
          to="/"
          color={isActive("/") ? "primary" : "inherit"}
          sx={{ fontWeight: 700 }}
        >
          Home
        </Button>

        <Button
          component={RouterLink}
          to="/login"
          color={isActive("/login") ? "primary" : "inherit"}
          sx={{ fontWeight: 700 }}
        >
          Login
        </Button>

        <Button
          component={RouterLink}
          to="/register"
          color={isActive("/register") ? "primary" : "inherit"}
          sx={{ fontWeight: 700 }}
        >
          Register
        </Button>

        <Tooltip title={mode === "light" ? "Dark mode" : "Light mode"}>
          <IconButton onClick={toggleTheme} color="inherit">
            {mode === "light" ? <DarkModeIcon /> : <LightModeIcon />}
          </IconButton>
        </Tooltip>
      </Toolbar>
    </AppBar>
  );
}

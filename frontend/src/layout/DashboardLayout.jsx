// frontend/src/layout/DashboardLayout.jsx
import React, { useMemo, useState } from "react";
import {
  AppBar,
  Box,
  CssBaseline,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Avatar,
  Tooltip,
  Menu,
  MenuItem,
  Chip,
} from "@mui/material";

import MenuIcon from "@mui/icons-material/Menu";
import DashboardIcon from "@mui/icons-material/Dashboard";
import PeopleIcon from "@mui/icons-material/People";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import GroupsIcon from "@mui/icons-material/Groups";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import BloodtypeIcon from "@mui/icons-material/Bloodtype";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import LogoutIcon from "@mui/icons-material/Logout";
import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";

// ✅ NEW ICON for doctor chat
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";

import externalLinks from "../config/externalLinks";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";

const drawerWidth = 280;

// Safely read user from localStorage
function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

function buildMenu(role) {
  // Everyone (logged in)
  const base = [
    { label: "Overview", icon: <DashboardIcon />, to: "/dashboard" },
    { label: "Appointments", icon: <EventAvailableIcon />, to: "/dashboard/appointments" },
  ];

  // Admin sees everything
  if (role === "admin") {
    return [
      ...base,
      { label: "Patients", icon: <PeopleIcon />, to: "/dashboard/patients" },
      { label: "Doctors", icon: <LocalHospitalIcon />, to: "/dashboard/doctors" },
      { label: "Staff", icon: <GroupsIcon />, to: "/dashboard/staff" },
      { label: "Admin Panel", icon: <AdminPanelSettingsIcon />, to: "/dashboard/admin" },
    ];
  }

  // Doctor sees patients + appointments + ✅ doctor chat
  if (role === "doctor") {
    return [
      ...base,
      { label: "Patients", icon: <PeopleIcon />, to: "/dashboard/patients" },

      // ✅ NEW Doctor Chat item
      { label: "Doctor Chat", icon: <ChatBubbleOutlineIcon />, to: "/dashboard/doctor-chat" },
    ];
  }

  // Staff sees patients + appointments
  return [...base, { label: "Patients", icon: <PeopleIcon />, to: "/dashboard/patients" }];
}

export default function DashboardLayout({ mode, setMode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const user = getStoredUser();
  const role = user?.role || "staff";
  const name = user?.name || "User";
  const email = user?.email || "";

  const menu = useMemo(() => buildMenu(role), [role]);

  const [anchorEl, setAnchorEl] = useState(null);
  const openMenu = Boolean(anchorEl);

  const toggleTheme = () => setMode(mode === "light" ? "dark" : "light");
  const handleDrawerToggle = () => setMobileOpen((prev) => !prev);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const drawer = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <Box sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
          Hospital Dashboard
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Patient Care Platform
        </Typography>

        <Box sx={{ mt: 2, display: "flex", gap: 1, alignItems: "center" }}>
          <Chip
            size="small"
            label={role.toUpperCase()}
            color={role === "admin" ? "primary" : role === "doctor" ? "secondary" : "default"}
            variant="filled"
          />
          <Chip size="small" label="Secure" variant="outlined" />
        </Box>
      </Box>

      <Divider />

      <List sx={{ px: 1, py: 1 }}>
        {menu.map((item) => {
          const selected =
            location.pathname === item.to ||
            (item.to !== "/dashboard" && location.pathname.startsWith(item.to));

          return (
            <ListItemButton
              key={item.to}
              component={Link}
              to={item.to}
              selected={selected}
              onClick={() => setMobileOpen(false)}
              sx={{ borderRadius: 2, mx: 1, my: 0.5 }}
            >
              <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{ fontWeight: selected ? 700 : 600 }}
              />
            </ListItemButton>
          );
        })}

        {/* ✅ Blood Bank (External link in new tab) */}
        <ListItemButton
          component="a"
          href={externalLinks.bloodBank}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => setMobileOpen(false)}
          sx={{ borderRadius: 2, mx: 1, my: 0.5 }}
        >
          <ListItemIcon sx={{ minWidth: 40 }}>
            <BloodtypeIcon />
          </ListItemIcon>
          <ListItemText primary="Blood Bank" primaryTypographyProps={{ fontWeight: 600 }} />
          <OpenInNewIcon fontSize="small" />
        </ListItemButton>
      </List>

      <Box sx={{ flexGrow: 1 }} />

      <Divider />

      <Box sx={{ p: 2, display: "flex", gap: 1, alignItems: "center" }}>
        <Avatar sx={{ width: 36, height: 36 }}>{name?.[0]?.toUpperCase() || "U"}</Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="body2" sx={{ fontWeight: 700 }} noWrap>
            {name}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap>
            {email}
          </Typography>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />

      {/* Top Bar */}
      <AppBar
        position="fixed"
        color="default"
        elevation={0}
        sx={{
          borderBottom: 1,
          borderColor: "divider",
          backdropFilter: "blur(8px)",
          backgroundColor: "background.paper",
          zIndex: (theme) => theme.zIndex.drawer + 1,
        }}
      >
        <Toolbar sx={{ gap: 1 }}>
          <IconButton
            color="inherit"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ display: { md: "none" } }}
          >
            <MenuIcon />
          </IconButton>

          <Typography
            variant="h6"
            sx={{ fontWeight: 800, cursor: "pointer" }}
            component={Link}
            to="/"
            style={{ textDecoration: "none", color: "inherit" }}
          >
            Hospital Patient Care Dashboard
          </Typography>

          <Box sx={{ flexGrow: 1 }} />

          <Tooltip title={mode === "light" ? "Dark mode" : "Light mode"}>
            <IconButton onClick={toggleTheme}>
              {mode === "light" ? <DarkModeIcon /> : <LightModeIcon />}
            </IconButton>
          </Tooltip>

          <Tooltip title="Account">
            <IconButton onClick={(e) => setAnchorEl(e.currentTarget)}>
              <Avatar sx={{ width: 34, height: 34 }}>{name?.[0]?.toUpperCase() || "U"}</Avatar>
            </IconButton>
          </Tooltip>

          <Menu anchorEl={anchorEl} open={openMenu} onClose={() => setAnchorEl(null)}>
            <MenuItem disabled>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  {name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {role.toUpperCase()}
                </Typography>
              </Box>
            </MenuItem>
            <Divider />
            <MenuItem
              onClick={() => {
                setAnchorEl(null);
                handleLogout();
              }}
            >
              <ListItemIcon>
                <LogoutIcon fontSize="small" />
              </ListItemIcon>
              Logout
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      {/* Left Drawer */}
      <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}>
        {/* Mobile */}
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: "block", md: "none" },
            "& .MuiDrawer-paper": { width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>

        {/* Desktop */}
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: "none", md: "block" },
            "& .MuiDrawer-paper": { width: drawerWidth, boxSizing: "border-box" },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, md: 3 },
          width: { md: `calc(100% - ${drawerWidth}px)` },
          minHeight: "100vh",
          backgroundColor: "background.default",
        }}
      >
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
}

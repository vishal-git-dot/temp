import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Stack,
  TextField,
  Button,
  Divider,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
} from "@mui/material";
import API from "../../api/axios";

function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

export default function Doctors() {
  const user = getUser();
  const role = user?.role || "staff";
  const isAdmin = role === "admin";

  const [doctors, setDoctors] = useState([]);

  const [form, setForm] = useState({
    name: "",
    specialty: "",
    phone: "",
    department: "",
    email: "",
    password: "",
  });

  const load = async () => {
    const { data } = await API.get("/doctors");
    setDoctors(data || []);
  };

  useEffect(() => {
    load().catch((e) => alert(e.response?.data?.message || "Failed to load doctors"));
  }, []);

  const create = async () => {
    try {
      if (!form.name || !form.specialty || !form.phone) {
        alert("Name, Specialty, Phone are required");
        return;
      }

      // ✅ Option 2: if email+password provided -> backend creates User(role=doctor) + links Doctor.user
      const payload = {
        name: form.name,
        specialty: form.specialty,
        phone: form.phone,
        department: form.department,
      };

      // If admin wants login-enabled doctor, require both email and password
      if (form.email && form.password) {
        payload.email = form.email;
        payload.password = form.password;
      }

      await API.post("/doctors", payload);

      setForm({
        name: "",
        specialty: "",
        phone: "",
        department: "",
        email: "",
        password: "",
      });

      await load();
      alert("Doctor created successfully");
    } catch (e) {
      alert(e.response?.data?.message || "Create doctor failed");
    }
  };

  const loginChip = (d) =>
    d.user ? <Chip size="small" label="Login Enabled" color="success" /> : <Chip size="small" label="No Login" />;

  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 800, mb: 2 }}>
        Doctors
      </Typography>

      {isAdmin && (
        <Paper variant="outlined" sx={{ p: 2, borderRadius: 3, mb: 2 }}>
          <Typography sx={{ fontWeight: 700, mb: 1 }}>Add Doctor</Typography>

          <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
            <TextField
              label="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              fullWidth
            />
            <TextField
              label="Specialty"
              value={form.specialty}
              onChange={(e) => setForm({ ...form, specialty: e.target.value })}
              fullWidth
            />
            <TextField
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              fullWidth
            />
            <TextField
              label="Department"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              fullWidth
            />
          </Stack>

          <Divider sx={{ my: 2 }} />

          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            Optional: To make the doctor able to log in and appear in the Appointment dropdown (login-enabled),
            enter Email + Password.
          </Typography>

          <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
            <TextField
              label="Doctor Email (optional)"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              fullWidth
            />
            <TextField
              label="Doctor Password (optional)"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              fullWidth
            />
            <Button variant="contained" onClick={create} sx={{ minWidth: 160 }}>
              Create
            </Button>
          </Stack>
        </Paper>
      )}

      <Paper variant="outlined" sx={{ borderRadius: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Specialty</TableCell>
              <TableCell>Department</TableCell>
              <TableCell>Phone</TableCell>
              <TableCell>Login</TableCell>
              <TableCell>User Email</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {doctors.map((d) => (
              <TableRow key={d._id}>
                <TableCell>{d.name}</TableCell>
                <TableCell>{d.specialty}</TableCell>
                <TableCell>{d.department || "-"}</TableCell>
                <TableCell>{d.phone}</TableCell>
                <TableCell>{loginChip(d)}</TableCell>
                <TableCell>{d.user?.email || "-"}</TableCell>
              </TableRow>
            ))}
            {doctors.length === 0 && (
              <TableRow>
                <TableCell colSpan={6}>No doctors yet.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
}

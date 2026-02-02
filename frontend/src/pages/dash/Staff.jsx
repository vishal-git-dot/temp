import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Stack,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  MenuItem,
  Divider,
  IconButton,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import API from "../../api/axios";

const initialForm = {
  name: "",
  role: "",
  shift: "Morning",
  phone: "",
};

const shifts = ["Morning", "Evening", "Night"];
const roles = ["Nurse", "Technician", "Attendant", "Receptionist"]; // Add roles here

function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

export default function Staff() {
  const user = getUser();
  const isAdmin = user?.role === "admin";

  const [staffList, setStaffList] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const loadStaff = async () => {
    const { data } = await API.get("/staff");
    setStaffList(data);
  };

  useEffect(() => {
    if (!isAdmin) return;
    loadStaff().catch((e) =>
      alert(e.response?.data?.message || "Failed to load staff")
    );
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <Box>
        <Typography variant="h6" color="error">
          Access denied. Admin only.
        </Typography>
      </Box>
    );
  }

  const submitStaff = async () => {
    try {
      if (!form.name || !form.role || !form.phone) {
        alert("Please fill all required fields");
        return;
      }

      if (editingId) {
        await API.put(`/staff/${editingId}`, form);
      } else {
        await API.post("/staff", form);
      }

      setForm(initialForm);
      setEditingId(null);
      await loadStaff();
    } catch (e) {
      alert(e.response?.data?.message || "Action failed");
    }
  };

  const deleteStaff = async (id) => {
    if (!window.confirm("Delete this staff member?")) return;
    try {
      await API.delete(`/staff/${id}`);
      await loadStaff();
    } catch (e) {
      alert(e.response?.data?.message || "Delete failed");
    }
  };

  const startEdit = (s) => {
    setForm({
      name: s.name,
      role: s.role,
      shift: s.shift,
      phone: s.phone,
    });
    setEditingId(s._id);
  };

  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 800, mb: 2 }}>
        Staff Management
      </Typography>

      {/* Create / Edit */}
      <Paper sx={{ p: 2, borderRadius: 3 }} variant="outlined">
        <Typography sx={{ fontWeight: 700, mb: 1 }}>
          {editingId ? "Edit Staff" : "Add Staff"}
        </Typography>

        <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
          <TextField
            label="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            fullWidth
          />

          {/* Role dropdown */}
          <TextField
            label="Role"
            select
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            fullWidth
          >
            {roles.map((role) => (
              <MenuItem key={role} value={role}>
                {role}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Shift"
            value={form.shift}
            onChange={(e) => setForm({ ...form, shift: e.target.value })}
            fullWidth
          >
            {shifts.map((s) => (
              <MenuItem key={s} value={s}>
                {s}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            fullWidth
          />

          <Button
            variant="contained"
            onClick={submitStaff}
            sx={{ minWidth: 140 }}
          >
            {editingId ? "Update" : "Create"}
          </Button>
        </Stack>

        <Divider sx={{ my: 2 }} />
      </Paper>

      {/* Staff Table */}
      <Paper sx={{ mt: 2, borderRadius: 3 }} variant="outlined">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Shift</TableCell>
              <TableCell>Phone</TableCell>
              <TableCell align="right">Action</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {staffList.map((s) => (
              <TableRow key={s._id}>
                <TableCell>{s.name}</TableCell>
                <TableCell>{s.role}</TableCell>
                <TableCell>{s.shift}</TableCell>
                <TableCell>{s.phone}</TableCell>
                <TableCell align="right">
                  <Button size="small" onClick={() => startEdit(s)}>
                    Edit
                  </Button>
                  <IconButton
                    color="error"
                    onClick={() => deleteStaff(s._id)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}

            {staffList.length === 0 && (
              <TableRow>
                <TableCell colSpan={5}>No staff found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
}

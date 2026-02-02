import React, { useEffect, useMemo, useState } from "react";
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  IconButton,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import API from "../../api/axios";

function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

// ✅ Dropdown values (edit these)
const SPECIALTIES = [
  "General Medicine",
  "Cardiology",
  "Dermatology",
  "ENT",
  "Gastroenterology",
  "Gynecology",
  "Neurology",
  "Oncology",
  "Ophthalmology",
  "Orthopedics",
  "Pediatrics",
  "Psychiatry",
  "Pulmonology",
  "Radiology",
  "Urology",
];

const DEPARTMENTS = [
  "OPD",
  "IPD",
  "Emergency",
  "ICU",
  "Surgery",
  "Radiology",
  "Laboratory",
  "Pharmacy",
  "Administration",
];

export default function Doctors() {
  const user = getUser();
  const role = user?.role || "staff";
  const isAdmin = role === "admin";

  const [doctors, setDoctors] = useState([]);

  // CREATE form
  const [form, setForm] = useState({
    name: "",
    specialty: "",
    phone: "",
    department: "",
    email: "",
    password: "",
  });

  // EDIT modal state
  const [editOpen, setEditOpen] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editDoctorId, setEditDoctorId] = useState(null);

  // Edit form (prefilled)
  const [editForm, setEditForm] = useState({
    name: "",
    specialty: "",
    phone: "",
    department: "",
    // optional:
    email: "",
    password: "",
  });

  const load = async () => {
    const { data } = await API.get("/doctors");
    setDoctors(data || []);
  };

  useEffect(() => {
    load().catch((e) => alert(e.response?.data?.message || "Failed to load doctors"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const create = async () => {
    try {
      if (!form.name || !form.specialty || !form.phone) {
        alert("Name, Specialty, Phone are required");
        return;
      }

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

  const deleteDoctor = async (id) => {
    if (!window.confirm("Are you sure you want to delete this doctor?")) return;

    try {
      await API.delete(`/doctors/${id}`);
      await load();
      alert("Doctor deleted successfully");
    } catch (e) {
      alert(e.response?.data?.message || "Delete doctor failed");
    }
  };

  const loginChip = (d) =>
    d.user ? (
      <Chip size="small" label="Login Enabled" color="success" />
    ) : (
      <Chip size="small" label="No Login" />
    );

  // ---------- EDIT FLOW ----------
  const openEdit = (doctor) => {
    setEditDoctorId(doctor._id);

    setEditForm({
      name: doctor.name || "",
      specialty: doctor.specialty || "",
      phone: doctor.phone || "",
      department: doctor.department || "",
      // Optional fields:
      email: doctor.user?.email || "",
      password: "",
    });

    setEditOpen(true);
  };

  const closeEdit = () => {
    setEditOpen(false);
    setEditDoctorId(null);
    setSavingEdit(false);
    setEditForm({
      name: "",
      specialty: "",
      phone: "",
      department: "",
      email: "",
      password: "",
    });
  };

  const saveEdit = async () => {
    if (!editDoctorId) return;

    // basic validation
    if (!editForm.name || !editForm.specialty || !editForm.phone) {
      alert("Name, Specialty, Phone are required");
      return;
    }

    setSavingEdit(true);
    try {
      const payload = {
        name: editForm.name,
        specialty: editForm.specialty,
        phone: editForm.phone,
        department: editForm.department,
      };

      // OPTIONAL: updating doctor login credentials
      if (editForm.email && editForm.email.trim()) {
        payload.email = editForm.email.trim();
      }
      if (editForm.password && editForm.password.trim()) {
        payload.password = editForm.password.trim();
      }

      await API.put(`/doctors/${editDoctorId}`, payload);

      await load();
      alert("Doctor updated successfully");
      closeEdit();
    } catch (e) {
      alert(e.response?.data?.message || "Update doctor failed");
    } finally {
      setSavingEdit(false);
    }
  };

  // Small helper: show Edit/Delete only for admin
  const canEdit = useMemo(() => isAdmin, [isAdmin]);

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

            {/* ✅ Specialty dropdown */}
            <TextField
              label="Specialty"
              select
              value={form.specialty}
              onChange={(e) => setForm({ ...form, specialty: e.target.value })}
              fullWidth
              required
            >
              {SPECIALTIES.map((s) => (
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

            {/* ✅ Department dropdown */}
            <TextField
              label="Department"
              select
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              fullWidth
            >
              <MenuItem value="">None</MenuItem>
              {DEPARTMENTS.map((d) => (
                <MenuItem key={d} value={d}>
                  {d}
                </MenuItem>
              ))}
            </TextField>
          </Stack>

          <Divider sx={{ my: 2 }} />

          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            Optional: To make the doctor able to log in (login-enabled),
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
              {canEdit && <TableCell align="right">Actions</TableCell>}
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

                {canEdit && (
                  <TableCell align="right">
                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      <Button size="small" variant="outlined" onClick={() => openEdit(d)}>
                        Edit
                      </Button>

                      <IconButton color="error" onClick={() => deleteDoctor(d._id)}>
                        <DeleteIcon />
                      </IconButton>
                    </Stack>
                  </TableCell>
                )}
              </TableRow>
            ))}

            {doctors.length === 0 && (
              <TableRow>
                <TableCell colSpan={canEdit ? 7 : 6}>No doctors yet.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>

      {/* -------- EDIT MODAL -------- */}
      <Dialog open={editOpen} onClose={closeEdit} fullWidth maxWidth="sm">
        <DialogTitle>Edit Doctor</DialogTitle>

        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Name"
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              fullWidth
              required
            />

            {/* ✅ Specialty dropdown */}
            <TextField
              label="Specialty"
              select
              value={editForm.specialty}
              onChange={(e) => setEditForm({ ...editForm, specialty: e.target.value })}
              fullWidth
              required
            >
              {SPECIALTIES.map((s) => (
                <MenuItem key={s} value={s}>
                  {s}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Phone"
              value={editForm.phone}
              onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
              fullWidth
              required
            />

            {/* ✅ Department dropdown */}
            <TextField
              label="Department"
              select
              value={editForm.department}
              onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
              fullWidth
            >
              <MenuItem value="">None</MenuItem>
              {DEPARTMENTS.map((d) => (
                <MenuItem key={d} value={d}>
                  {d}
                </MenuItem>
              ))}
            </TextField>

            <Divider />

            <Typography variant="body2" color="text.secondary">
              Optional: Update doctor login credentials (only works if backend supports it).
            </Typography>

            <TextField
              label="Doctor Email (optional)"
              value={editForm.email}
              onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
              fullWidth
            />
            <TextField
              label="Reset Password (optional)"
              type="password"
              value={editForm.password}
              onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
              fullWidth
              helperText="Leave empty to keep current password"
            />
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button onClick={closeEdit} disabled={savingEdit}>
            Cancel
          </Button>
          <Button variant="contained" onClick={saveEdit} disabled={savingEdit}>
            {savingEdit ? "Saving..." : "Save Changes"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

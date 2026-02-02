import React, { useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Box,
  Typography,
  Paper,
  Button,
  TextField,
  Stack,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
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

const GENDERS = ["Male", "Female", "Other"];
const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function Patients() {
  const user = getUser();
  const role = user?.role || "staff";

  const canCreate = role === "admin" || role === "staff";
  const canDelete = role === "admin"; // backend allows admin delete only
  const canEdit = role === "admin" || role === "staff"; // you can change if backend differs

  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState({
    name: "",
    age: "",
    gender: "Male",
    bloodGroup: "",
    phone: "",
    address: "", // Added address field
  });

  // -------- EDIT STATE --------
  const [editOpen, setEditOpen] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editPatientId, setEditPatientId] = useState(null);

  const [editForm, setEditForm] = useState({
    name: "",
    age: "",
    gender: "Male",
    bloodGroup: "",
    phone: "",
    address: "", // Added address field
  });

  const load = async () => {
    const { data } = await API.get("/patients");
    setPatients(data || []);
  };

  useEffect(() => {
    load().catch((e) => alert(e.response?.data?.message || "Failed to load patients"));
  }, []);

  const create = async () => {
    try {
      await API.post("/patients", {
        ...form,
        age: Number(form.age),
      });
      setForm({
        name: "",
        age: "",
        gender: "Male",
        bloodGroup: "",
        phone: "",
        address: "", // Reset address field
      });
      await load();
    } catch (e) {
      alert(e.response?.data?.message || "Create failed");
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Are you sure you want to delete this patient?")) return;

    try {
      await API.delete(`/patients/${id}`);
      await load();
    } catch (e) {
      alert(e.response?.data?.message || "Delete failed");
    }
  };

  // -------- EDIT FLOW --------
  const startEdit = (p) => {
    setEditPatientId(p._id);
    setEditForm({
      name: p.name || "",
      age: String(p.age ?? ""),
      gender: p.gender || "Male",
      bloodGroup: p.bloodGroup || "",
      phone: p.phone || "",
      address: p.address || "", // Set the address field for edit
    });
    setEditOpen(true);
  };

  const closeEdit = () => {
    setEditOpen(false);
    setSavingEdit(false);
    setEditPatientId(null);
    setEditForm({
      name: "",
      age: "",
      gender: "Male",
      bloodGroup: "",
      phone: "",
      address: "", // Reset address field
    });
  };

  // Use the backend controller's `updatePatient` API here
  const saveEdit = async () => {
    if (!editPatientId) return;

    if (!editForm.name || !editForm.age || !editForm.phone) {
      alert("Name, Age, Phone are required");
      return;
    }

    setSavingEdit(true);
    try {
      const payload = {
        ...editForm,
        age: Number(editForm.age),
      };

      await API.put(`/patients/${editPatientId}`, payload);

      await load();
      alert("Patient updated successfully");
      closeEdit();
    } catch (e) {
      alert(e.response?.data?.message || "Update failed");
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 800, mb: 2 }}>
        Patients
      </Typography>

      {canCreate && (
        <Paper sx={{ p: 2, borderRadius: 3 }} variant="outlined">
          <Typography sx={{ fontWeight: 700, mb: 1 }}>Add Patient</Typography>

          <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
            <TextField
              label="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <TextField
              label="Age"
              type="number"
              value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })}
            />

            {/* Optional: dropdown gender */}
            <TextField
              label="Gender"
              select
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
            >
              {GENDERS.map((g) => (
                <MenuItem key={g} value={g}>
                  {g}
                </MenuItem>
              ))}
            </TextField>

            {/* Optional: dropdown blood group */}
            <TextField
              label="Blood Group"
              select
              value={form.bloodGroup}
              onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
            >
              <MenuItem value="">None</MenuItem>
              {BLOOD_GROUPS.map((b) => (
                <MenuItem key={b} value={b}>
                  {b}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />

            {/* Address field */}
            <TextField
  label="Address"
  value={form.address}
  onChange={(e) => setForm({ ...form, address: e.target.value })}

/>

            <Button variant="contained" onClick={create}>
              Create
            </Button>
          </Stack>

          <Divider sx={{ my: 2 }} />
        </Paper>
      )}

      <Paper sx={{ mt: 2, p: 0, borderRadius: 3 }} variant="outlined">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Age</TableCell>
              <TableCell>Gender</TableCell>
              <TableCell>Blood</TableCell>
              <TableCell>Phone</TableCell>
              <TableCell>Address</TableCell> {/* Address column */}
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {patients.map((p) => (
              <TableRow key={p._id}>
                <TableCell>{p.name}</TableCell>
                <TableCell>{p.age}</TableCell>
                <TableCell>{p.gender}</TableCell>
                <TableCell>{p.bloodGroup}</TableCell>
                <TableCell>{p.phone}</TableCell>
                <TableCell>{p.address}</TableCell> {/* Display Address */}

                <TableCell align="right">
                  <Stack direction="row" spacing={1} justifyContent="flex-end" alignItems="center">
                    {/* Progress */}
                    <Button
                      size="small"
                      component={RouterLink}
                      to={`/dashboard/patients/${p._id}/progress`}
                    >
                      Progress
                    </Button>

                    {/* ✅ Edit button */}
                    {canEdit && (
                      <Button size="small" onClick={() => startEdit(p)}>
                        Edit
                      </Button>
                    )}

                    {/* ✅ Delete icon (admin only) */}
                    {canDelete && (
                      <IconButton color="error" onClick={() => remove(p._id)}>
                        <DeleteIcon />
                      </IconButton>
                    )}
                  </Stack>
                </TableCell>
              </TableRow>
            ))}

            {patients.length === 0 && (
              <TableRow>
                <TableCell colSpan={7}>No patients yet.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>

      {/* -------- EDIT MODAL -------- */}
      <Dialog open={editOpen} onClose={closeEdit} fullWidth maxWidth="sm">
        <DialogTitle>Edit Patient</DialogTitle>

        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Name"
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              fullWidth
              required
            />
            <TextField
              label="Age"
              type="number"
              value={editForm.age}
              onChange={(e) => setEditForm({ ...editForm, age: e.target.value })}
              fullWidth
              required
            />

            <TextField
              label="Gender"
              select
              value={editForm.gender}
              onChange={(e) => setEditForm({ ...editForm, gender: e.target.value })}
              fullWidth
            >
              {GENDERS.map((g) => (
                <MenuItem key={g} value={g}>
                  {g}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Blood Group"
              select
              value={editForm.bloodGroup}
              onChange={(e) => setEditForm({ ...editForm, bloodGroup: e.target.value })}
              fullWidth
            >
              <MenuItem value="">None</MenuItem>
              {BLOOD_GROUPS.map((b) => (
                <MenuItem key={b} value={b}>
                  {b}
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

            <TextField
              label="Address"
              value={editForm.address}
              onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
              fullWidth
              multiline
              minRows={2}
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

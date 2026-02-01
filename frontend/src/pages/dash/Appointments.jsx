// ✅ Apply Option A inside: frontend/src/pages/dash/Appointments.jsx
// Goal: If logged-in role is "doctor", show ONLY appointments assigned to that doctor user.

import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Stack,
  Divider,
  MenuItem,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  IconButton,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import API from "../../api/axios";

const statusOptions = ["Pending", "Approved", "Cancelled"];

function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

export default function Appointments() {
  const user = getUser();
  const role = user?.role || "staff";

  const canCreate = role === "admin" || role === "staff";
  const canDelete = role === "admin";
  const canUpdate = role === "admin" || role === "staff" || role === "doctor";

  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const [form, setForm] = useState({
    patient: "",
    doctor: "",
    date: "",
    startTime: "",
    endTime: "",
    notes: "",
  });

const loadAll = async () => {
  const [aRes, pRes, dRes] = await Promise.all([
    API.get("/appointments"),
    API.get("/patients"),
    API.get("/doctors/login-enabled"),
  ]);

  // Doctors dropdown: only login-enabled docs
  setDoctors(dRes.data || []);
  setPatients(pRes.data || []);

  // If your User object is missing _id, filtering will fail
  const myUserId = user?._id;

  // ✅ Doctor sees only own appointments:
  // Works when appointments populate doctor.user
  // Falls back safely if not populated
  const filteredAppointments =
    role === "doctor" && myUserId
      ? (aRes.data || []).filter((a) => {
          const apptDoctorUserId =
            a?.doctor?.user?._id ||
            a?.doctor?.user || // if backend returns just user id
            null;

          return String(apptDoctorUserId) === String(myUserId);
        })
      : aRes.data;

  setAppointments(filteredAppointments || []);
};


  useEffect(() => {
    loadAll().catch((e) =>
      alert(e.response?.data?.message || "Failed to load appointments")
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const patientMap = useMemo(() => {
    const map = new Map();
    patients.forEach((p) => map.set(p._id, p));
    return map;
  }, [patients]);

  const doctorMap = useMemo(() => {
    const map = new Map();
    doctors.forEach((d) => map.set(d._id, d));
    return map;
  }, [doctors]);

  const createAppointment = async () => {
    try {
      if (!form.patient || !form.doctor || !form.date || !form.startTime || !form.endTime) {
        alert("Please fill patient, doctor, date, startTime, endTime");
        return;
      }

      await API.post("/appointments", {
        patient: form.patient,
        doctor: form.doctor, // doctor profile id
        date: new Date(form.date),
        startTime: form.startTime,
        endTime: form.endTime,
        notes: form.notes,
      });

      setForm({
        patient: "",
        doctor: "",
        date: "",
        startTime: "",
        endTime: "",
        notes: "",
      });

      await loadAll();
    } catch (e) {
      alert(e.response?.data?.message || "Create appointment failed");
    }
  };

  const updateStatus = async (id, status) => {
    if (!canUpdate) return;
    try {
      await API.put(`/appointments/${id}`, { status });
      await loadAll();
    } catch (e) {
      alert(e.response?.data?.message || "Update failed");
    }
  };

  const deleteAppointment = async (id) => {
    if (!canDelete) return;
    if (!window.confirm("Delete this appointment?")) return;
    try {
      await API.delete(`/appointments/${id}`);
      await loadAll();
    } catch (e) {
      alert(e.response?.data?.message || "Delete failed");
    }
  };

  const statusChip = (status) => {
    if (status === "Approved") return <Chip size="small" label="Approved" color="success" />;
    if (status === "Cancelled") return <Chip size="small" label="Cancelled" color="error" />;
    return <Chip size="small" label="Pending" color="warning" />;
  };

  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 800, mb: 2 }}>
        Appointments
      </Typography>

      {canCreate && (
        <Paper sx={{ p: 2, borderRadius: 3 }} variant="outlined">
          <Typography sx={{ fontWeight: 700, mb: 1 }}>Create Appointment</Typography>

          <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
            <TextField
              select
              label="Patient"
              value={form.patient}
              onChange={(e) => setForm({ ...form, patient: e.target.value })}
              fullWidth
            >
              {patients.map((p) => (
                <MenuItem key={p._id} value={p._id}>
                  {p.name} ({p.bloodGroup})
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              label="Doctor"
              value={form.doctor}
              onChange={(e) => setForm({ ...form, doctor: e.target.value })}
              fullWidth
            >
              {doctors.map((d) => (
                <MenuItem key={d._id} value={d._id}>
                  {d.name} — {d.specialty}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Date"
              type="date"
              InputLabelProps={{ shrink: true }}
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              fullWidth
            />

            <TextField
              label="Start"
              type="time"
              InputLabelProps={{ shrink: true }}
              value={form.startTime}
              onChange={(e) => setForm({ ...form, startTime: e.target.value })}
              fullWidth
            />

            <TextField
              label="End"
              type="time"
              InputLabelProps={{ shrink: true }}
              value={form.endTime}
              onChange={(e) => setForm({ ...form, endTime: e.target.value })}
              fullWidth
            />

            <Button variant="contained" onClick={createAppointment} sx={{ minWidth: 160 }}>
              Create
            </Button>
          </Stack>

          <TextField
            label="Notes (optional)"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            fullWidth
            multiline
            rows={2}
            sx={{ mt: 2 }}
          />

          <Divider sx={{ my: 2 }} />
          <Typography variant="body2" color="text.secondary">
            Admin/Staff can create. Admin/Staff/Doctor can update status. Admin can delete.
          </Typography>
        </Paper>
      )}

      <Paper sx={{ mt: 2, borderRadius: 3 }} variant="outlined">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Date</TableCell>
              <TableCell>Time</TableCell>
              <TableCell>Patient</TableCell>
              <TableCell>Doctor</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Notes</TableCell>
              {(canUpdate || canDelete) && <TableCell align="right">Actions</TableCell>}
            </TableRow>
          </TableHead>

          <TableBody>
            {appointments.map((a) => {
              const patientObj = typeof a.patient === "object" ? a.patient : patientMap.get(a.patient);
              const doctorObj = typeof a.doctor === "object" ? a.doctor : doctorMap.get(a.doctor);

              const dateStr = a.date ? new Date(a.date).toLocaleDateString() : "-";

              return (
                <TableRow key={a._id}>
                  <TableCell>{dateStr}</TableCell>
                  <TableCell>
                    {a.startTime} - {a.endTime}
                  </TableCell>
                  <TableCell>
                    {patientObj ? `${patientObj.name} (${patientObj.bloodGroup || "-"})` : "—"}
                  </TableCell>
                  <TableCell>
                    {doctorObj ? `${doctorObj.name} (${doctorObj.specialty || "-"})` : "—"}
                  </TableCell>
                  <TableCell>{statusChip(a.status)}</TableCell>
                  <TableCell>{a.notes || "-"}</TableCell>

                  {(canUpdate || canDelete) && (
                    <TableCell align="right">
                      {canUpdate && (
                        <TextField
                          select
                          size="small"
                          value={a.status || "Pending"}
                          onChange={(e) => updateStatus(a._id, e.target.value)}
                          sx={{ width: 140, mr: 1 }}
                        >
                          {statusOptions.map((s) => (
                            <MenuItem key={s} value={s}>
                              {s}
                            </MenuItem>
                          ))}
                        </TextField>
                      )}

                      {canDelete && (
                        <IconButton color="error" onClick={() => deleteAppointment(a._id)}>
                          <DeleteIcon />
                        </IconButton>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              );
            })}

            {appointments.length === 0 && (
              <TableRow>
                <TableCell colSpan={7}>
                  {role === "doctor"
                    ? "No appointments assigned to you yet."
                    : "No appointments found."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
}

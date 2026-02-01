import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Stack,
  Chip,
  Divider,
  TextField,
  Button,
  CircularProgress,
  MenuItem,
} from "@mui/material";
import { useParams } from "react-router-dom";
import API from "../../api/axios";

const statusOptions = ["Improving", "Stable", "Critical", "Discharged"];

function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

const statusChip = (status) => {
  if (status === "Improving") return <Chip size="small" label="Improving" color="success" />;
  if (status === "Critical") return <Chip size="small" label="Critical" color="error" />;
  if (status === "Discharged") return <Chip size="small" label="Discharged" color="info" />;
  return <Chip size="small" label="Stable" color="warning" />;
};

export default function PatientProgress() {
  const { id } = useParams();
  const user = getUser();
  const role = user?.role || "staff";
  const canAdd = role === "admin" || role === "doctor";

  const [loading, setLoading] = useState(true);
  const [patient, setPatient] = useState(null);

  const [note, setNote] = useState("");
  const [status, setStatus] = useState("Stable");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const { data } = await API.get(`/patients/${id}/progress`);
    setPatient(data);
  };

  useEffect(() => {
    (async () => {
      try {
        await load();
      } catch (e) {
        alert(e.response?.data?.message || "Failed to load progress");
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const header = useMemo(() => {
    if (!patient) return null;

    const assignedDoctorText = patient.assignedDoctor
      ? typeof patient.assignedDoctor === "object"
        ? `${patient.assignedDoctor.name} (${patient.assignedDoctor.specialty || "—"})`
        : "Assigned (not populated)"
      : "Not assigned";

    return (
      <Paper variant="outlined" sx={{ p: 2, borderRadius: 3, mb: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 800 }}>
          {patient.name}
        </Typography>

        <Typography variant="body2" color="text.secondary">
          Age: {patient.age} • Gender: {patient.gender} • Blood: {patient.bloodGroup} • Phone:{" "}
          {patient.phone}
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Assigned Doctor: {assignedDoctorText}
        </Typography>
      </Paper>
    );
  }, [patient]);

  const submit = async () => {
    if (!note.trim()) {
      alert("Please write a progress note");
      return;
    }

    setSaving(true);
    try {
      const { data } = await API.post(`/patients/${id}/progress`, { note, status });

      setPatient((prev) => ({
        ...prev,
        progressNotes: data.progressNotes,
      }));

      setNote("");
      setStatus("Stable");
    } catch (e) {
      alert(e.response?.data?.message || "Failed to add note");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 800, mb: 2 }}>
        Patient Progress
      </Typography>

      {header}

      {canAdd && (
        <Paper variant="outlined" sx={{ p: 2, borderRadius: 3, mb: 2 }}>
          <Typography sx={{ fontWeight: 700, mb: 1 }}>Add Progress Note</Typography>

          <Stack spacing={2}>
            <TextField
              select
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              fullWidth
            >
              {statusOptions.map((s) => (
                <MenuItem key={s} value={s}>
                  {s}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Progress Note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              fullWidth
              multiline
              rows={3}
            />

            <Button variant="contained" onClick={submit} disabled={saving}>
              {saving ? "Saving..." : "Add Note"}
            </Button>
          </Stack>
        </Paper>
      )}

      <Paper variant="outlined" sx={{ p: 2, borderRadius: 3 }}>
        <Typography sx={{ fontWeight: 700 }}>Timeline</Typography>
        <Divider sx={{ my: 1.5 }} />

        {patient?.progressNotes?.length ? (
          <Stack spacing={2}>
            {patient.progressNotes.map((n, idx) => (
              <Paper key={n._id || idx} variant="outlined" sx={{ p: 2, borderRadius: 3 }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                  {statusChip(n.status)}
                  <Typography variant="body2" color="text.secondary">
                    {n.date ? new Date(n.date).toLocaleString() : ""}
                  </Typography>
                </Stack>

                <Typography sx={{ fontWeight: 700 }}>
                  {n.doctor?.name || "Doctor"}
                  {n.doctor?.role && (
                    <Typography
                      component="span"
                      sx={{ fontWeight: 400 }}
                      color="text.secondary"
                    >
                      {" "}
                      • {String(n.doctor.role).toUpperCase()}
                    </Typography>
                  )}
                </Typography>

                <Typography sx={{ mt: 1 }}>{n.note}</Typography>
              </Paper>
            ))}
          </Stack>
        ) : (
          <Typography color="text.secondary">No progress notes yet.</Typography>
        )}
      </Paper>
    </Box>
  );
}

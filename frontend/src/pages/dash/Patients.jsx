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
} from "@mui/material";
import API from "../../api/axios";

function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

export default function Patients() {
  const user = getUser();
  const role = user?.role || "staff";

  const canCreate = role === "admin" || role === "staff";
  const canDelete = role === "admin"; // backend allows admin delete only

  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState({
    name: "",
    age: "",
    gender: "Male",
    bloodGroup: "",
    phone: "",
    address: "",
  });

  const load = async () => {
    const { data } = await API.get("/patients");
    setPatients(data);
  };

  useEffect(() => {
    load().catch((e) =>
      alert(e.response?.data?.message || "Failed to load patients")
    );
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
        address: "",
      });
      await load();
    } catch (e) {
      alert(e.response?.data?.message || "Create failed");
    }
  };

  const remove = async (id) => {
    try {
      await API.delete(`/patients/${id}`);
      await load();
    } catch (e) {
      alert(e.response?.data?.message || "Delete failed");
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
            <TextField
              label="Gender"
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
            />
            <TextField
              label="Blood Group"
              value={form.bloodGroup}
              onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
            />
            <TextField
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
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

                <TableCell align="right">
                  {/* ✅ Progress button MUST be inside map so "p" exists */}
                  <Button
                    size="small"
                    component={RouterLink}
                    to={`/dashboard/patients/${p._id}/progress`}
                    sx={{ mr: 1 }}
                  >
                    Progress
                  </Button>

                  {/* Delete: admin only (matches backend) */}
                  {canDelete && (
                    <Button
                      size="small"
                      color="error"
                      onClick={() => remove(p._id)}
                    >
                      Delete
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}

            {patients.length === 0 && (
              <TableRow>
                <TableCell colSpan={6}>No patients yet.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
}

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
  Switch,
  IconButton,
  Divider,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import API from "../../api/axios";

const roles = ["admin", "doctor", "staff"];

function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

export default function AdminPanel() {
  const me = getUser();
  const isAdmin = me?.role === "admin";

  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "staff",
  });

  const loadUsers = async () => {
    const { data } = await API.get("/admin/users");
    setUsers(data);
  };

  useEffect(() => {
    if (!isAdmin) return;
    loadUsers().catch((e) =>
      alert(e.response?.data?.message || "Failed to load users")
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

  const createUser = async () => {
    try {
      if (!form.name || !form.email || !form.password) {
        alert("Please fill name, email, password");
        return;
      }
      await API.post("/admin/users", form);
      setForm({ name: "", email: "", password: "", role: "staff" });
      await loadUsers();
    } catch (e) {
      alert(e.response?.data?.message || "Create user failed");
    }
  };

  const updateUser = async (id, updates) => {
    try {
      await API.put(`/admin/users/${id}`, updates);
      await loadUsers();
    } catch (e) {
      alert(e.response?.data?.message || "Update failed");
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Delete this user?")) return;
    try {
      await API.delete(`/admin/users/${id}`);
      await loadUsers();
    } catch (e) {
      alert(e.response?.data?.message || "Delete failed");
    }
  };

  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 800, mb: 2 }}>
        Admin Panel — User Management
      </Typography>

      {/* Create User */}
      <Paper sx={{ p: 2, borderRadius: 3 }} variant="outlined">
        <Typography sx={{ fontWeight: 700, mb: 1 }}>Create User</Typography>

        <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
          <TextField
            label="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            fullWidth
          />
          <TextField
            label="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            fullWidth
          />
          <TextField
            label="Password"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            fullWidth
          />
          <TextField
            select
            label="Role"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            fullWidth
          >
            {roles.map((r) => (
              <MenuItem key={r} value={r}>
                {r.toUpperCase()}
              </MenuItem>
            ))}
          </TextField>

          <Button variant="contained" onClick={createUser} sx={{ minWidth: 160 }}>
            Create
          </Button>
        </Stack>

        <Divider sx={{ my: 2 }} />
        <Typography variant="body2" color="text.secondary">
          Admin can create users, change roles, disable accounts, and delete users.
        </Typography>
      </Paper>

      {/* Users Table */}
      <Paper sx={{ mt: 2, borderRadius: 3 }} variant="outlined">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Active</TableCell>
              <TableCell align="right">Action</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {users.map((u) => (
              <TableRow key={u._id}>
                <TableCell>{u.name}</TableCell>
                <TableCell>{u.email}</TableCell>

                <TableCell>
                  <TextField
                    select
                    size="small"
                    value={u.role}
                    onChange={(e) => updateUser(u._id, { role: e.target.value })}
                    sx={{ width: 140 }}
                    disabled={u._id === me._id} // prevent changing own role
                  >
                    {roles.map((r) => (
                      <MenuItem key={r} value={r}>
                        {r.toUpperCase()}
                      </MenuItem>
                    ))}
                  </TextField>
                </TableCell>

                <TableCell>
                  <Switch
                    checked={u.isActive !== false}
                    onChange={(e) =>
                      updateUser(u._id, { isActive: e.target.checked })
                    }
                    disabled={u._id === me._id} // prevent disabling self
                  />
                </TableCell>

                <TableCell align="right">
                  <IconButton
                    color="error"
                    onClick={() => deleteUser(u._id)}
                    disabled={u._id === me._id} // prevent deleting self
                  >
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}

            {users.length === 0 && (
              <TableRow>
                <TableCell colSpan={5}>No users found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
}

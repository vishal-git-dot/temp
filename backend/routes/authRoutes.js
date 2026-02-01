// backend/routes/authRoutes.js
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Doctor = require("../models/Doctor"); // ✅ ADD THIS

const router = express.Router();

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

const normalizeRole = (role) => {
  const r = String(role || "").toLowerCase().trim();
  if (["admin", "doctor", "staff"].includes(r)) return r;
  return "staff";
};

// ✅ Register
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  let { role } = req.body;

  try {
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required." });
    }

    role = normalizeRole(role);
    const cleanEmail = String(email).toLowerCase().trim();

    const userExists = await User.findOne({ email: cleanEmail });
    if (userExists) return res.status(400).json({ message: "User already exists." });

    // ✅ Only ONE admin allowed
    if (role === "admin") {
      const existingAdmin = await User.findOne({ role: "admin" });
      if (existingAdmin) {
        return res
          .status(400)
          .json({ message: "Admin registration unavailable. An admin already exists." });
      }
    }

    // ✅ create user (password hashing is done in User model hook)
    const user = await User.create({
      name,
      email: cleanEmail,
      password,
      role,
    });

    // ✅ IMPORTANT: auto-create doctor profile when role=doctor
    if (role === "doctor") {
      const already = await Doctor.findOne({ user: user._id });
      if (!already) {
        await Doctor.create({
          user: user._id,
          name: user.name,
          specialty: "General", // default
          phone: "—",          // default, can be updated later by admin
          department: "",
          availableTimeSlots: [],
        });
      }
    }

    return res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (err) {
    console.error("REGISTER ERROR:", err);
    return res.status(500).json({ message: err.message || "Server error" });
  }
});

// ✅ Login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const cleanEmail = String(email).toLowerCase().trim();

    const user = await User.findOne({ email: cleanEmail });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(String(password), user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    if (user.isActive === false) {
      return res.status(403).json({ message: "Account disabled. Contact admin." });
    }

    return res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (err) {
    console.error("LOGIN ERROR:", err);
    return res.status(500).json({ message: err.message || "Server error" });
  }
});

module.exports = router;

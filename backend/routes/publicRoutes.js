const express = require("express");
const User = require("../models/User");
const Doctor = require("../models/Doctor");

const router = express.Router();

// Public: check if an admin already exists
router.get("/admin-exists", async (req, res) => {
  try {
    const admin = await User.findOne({ role: "admin" }).select("_id");
    return res.json({ adminExists: !!admin });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// Public: login-enabled doctors
router.get("/doctors/login-enabled", async (req, res) => {
  try {
    const doctors = await Doctor.find({ user: { $ne: null } })
      .populate("user", "name email role")
      .sort({ createdAt: -1 });

    res.json(doctors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ Public: "online doctors" for landing chat bubble
// NOTE: Real online tracking requires socket presence tracking.
// For now, we return login-enabled doctors as available for chat.
router.get("/doctors/online", async (req, res) => {
  try {
    const doctors = await Doctor.find({ user: { $ne: null } })
      .populate("user", "name email role")
      .sort({ createdAt: -1 });

    // Fake-online for now (later: replace with real socket presence)
    const shaped = doctors.map((d) => ({
      _id: d._id,
      name: d.name,
      specialty: d.specialty,
      department: d.department,
      user: d.user,
      online: true,
    }));

    res.json(shaped);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

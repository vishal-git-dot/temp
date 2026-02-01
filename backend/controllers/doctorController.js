// backend/controllers/doctorController.js
const Doctor = require("../models/Doctor");
const User = require("../models/User");

// @desc    Create doctor profile + (optional) create linked doctor login user
// @route   POST /api/doctors
// @access  Admin
const createDoctor = async (req, res) => {
  try {
    const {
      name,
      specialty,
      phone,
      department,
      availableTimeSlots,
      email,
      password,
      user, // optional existing User id to link
    } = req.body;

    if (!name || !specialty || !phone) {
      return res.status(400).json({ message: "name, specialty, phone are required" });
    }

    let linkedUserId = user || null;

    // ✅ If email+password provided, create (or reuse) a doctor User
    if (email && password) {
      const existingUser = await User.findOne({ email: String(email).toLowerCase().trim() });

      if (existingUser) {
        if (existingUser.role !== "doctor") {
          return res.status(400).json({
            message: "Email already exists but is not a doctor account. Use a different email.",
          });
        }
        linkedUserId = existingUser._id;
      } else {
        const newUser = await User.create({
          name,
          email: String(email).toLowerCase().trim(),
          password, // User model hashes in pre-save
          role: "doctor",
        });
        linkedUserId = newUser._id;
      }
    }

    // ✅ If linking to a user, ensure that user exists and is doctor
    if (linkedUserId) {
      const u = await User.findById(linkedUserId).select("_id role email name");
      if (!u) return res.status(400).json({ message: "Linked user not found" });
      if (u.role !== "doctor") {
        return res.status(400).json({ message: "Linked user must have role=doctor" });
      }

      // Ensure no other Doctor profile already linked to this user
      const alreadyLinked = await Doctor.findOne({ user: linkedUserId }).select("_id");
      if (alreadyLinked) {
        return res.status(400).json({
          message: "This doctor user is already linked to a doctor profile",
        });
      }
    }

    const doctor = await Doctor.create({
      user: linkedUserId,
      name,
      specialty,
      phone,
      department: department || "",
      availableTimeSlots: Array.isArray(availableTimeSlots) ? availableTimeSlots : [],
    });

    const populated = await Doctor.findById(doctor._id).populate("user", "name email role");
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all doctors
// @route   GET /api/doctors
// @access  Admin/Doctor/Staff
const getDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find()
      .populate("user", "name email role")
      .sort({ createdAt: -1 });
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get only login-enabled doctors (Doctor.user exists)
// @route   GET /api/doctors/login-enabled
// @access  Admin/Doctor/Staff
const getLoginEnabledDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find({ user: { $ne: null } })
      .populate("user", "name email role")
      .sort({ createdAt: -1 });
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ NEW: Get the doctor profile linked to the logged-in doctor user
// @desc    Get my doctor profile (linked to req.user._id)
// @route   GET /api/doctors/me
// @access  Doctor
const getMyDoctorProfile = async (req, res) => {
  try {
    const userId = req.user?._id;

    const doctor = await Doctor.findOne({ user: userId }).populate("user", "name email role");
    if (!doctor) {
      return res.status(404).json({
        message: "Doctor profile not linked to this account",
      });
    }

    res.json(doctor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update doctor profile (admin)
// @route   PUT /api/doctors/:id
// @access  Admin
const updateDoctor = async (req, res) => {
  try {
    // block changing "user" via update to avoid accidental relinks
    const { user, ...safeBody } = req.body;

    const updated = await Doctor.findByIdAndUpdate(req.params.id, safeBody, { new: true }).populate(
      "user",
      "name email role"
    );

    if (!updated) return res.status(404).json({ message: "Doctor not found" });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete doctor profile (admin)
// @route   DELETE /api/doctors/:id
// @access  Admin
const deleteDoctor = async (req, res) => {
  try {
    const deleted = await Doctor.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Doctor not found" });
    res.json({ message: "Doctor deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createDoctor,
  getDoctors,
  getLoginEnabledDoctors,
  getMyDoctorProfile, // ✅ export it
  updateDoctor,
  deleteDoctor,
};

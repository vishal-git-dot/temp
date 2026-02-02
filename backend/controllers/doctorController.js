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

// @desc    Update doctor profile + optional login (admin)
// @route   PUT /api/doctors/:id
// @access  Admin
const updateDoctor = async (req, res) => {
  try {
    // block changing "user" via update to avoid accidental relinks
    const { user, email, password, ...safeBody } = req.body;

    const doctor = await Doctor.findById(req.params.id).populate("user", "name email role");
    if (!doctor) return res.status(404).json({ message: "Doctor not found" });

    // -------------------------------
    // 1) Update doctor profile fields
    // -------------------------------
    const updatedFields = {
      ...safeBody,
    };

    // ensure availableTimeSlots remains array if provided
    if ("availableTimeSlots" in safeBody) {
      updatedFields.availableTimeSlots = Array.isArray(safeBody.availableTimeSlots)
        ? safeBody.availableTimeSlots
        : [];
    }

    // Always keep name in sync if you want:
    // (optional) If you prefer NOT to sync, remove this section.
    // We'll sync after user updates too.

    // -------------------------------
    // 2) Optional: update/create/link login user
    // -------------------------------
    const wantsEmailUpdate = typeof email === "string" && email.trim().length > 0;
    const wantsPasswordUpdate = typeof password === "string" && password.trim().length > 0;

    if (wantsEmailUpdate || wantsPasswordUpdate) {
      // If updating password but doctor has no user yet, require email to create/link user.
      if (wantsPasswordUpdate && !doctor.user && !wantsEmailUpdate) {
        return res.status(400).json({
          message: "To set a password for a doctor without login, please provide an email too.",
        });
      }

      // Normalize email if provided
      const normalizedEmail = wantsEmailUpdate ? String(email).toLowerCase().trim() : null;

      let targetUser = null;

      if (wantsEmailUpdate) {
        // If email belongs to someone else:
        const existingUser = await User.findOne({ email: normalizedEmail });

        if (existingUser) {
          if (existingUser.role !== "doctor") {
            return res.status(400).json({
              message: "Email already exists but is not a doctor account. Use a different email.",
            });
          }

          // If existingUser is linked to another Doctor profile, block it
          const alreadyLinked = await Doctor.findOne({
            user: existingUser._id,
            _id: { $ne: doctor._id },
          }).select("_id");

          if (alreadyLinked) {
            return res.status(400).json({
              message: "This doctor user is already linked to another doctor profile",
            });
          }

          targetUser = existingUser;
        } else {
          // Create a new doctor user
          targetUser = await User.create({
            name: safeBody.name || doctor.name,
            email: normalizedEmail,
            password: wantsPasswordUpdate ? password.trim() : "Temp@12345", // fallback
            role: "doctor",
          });
        }

        // Link doctor profile to this user (if not already)
        doctor.user = targetUser._id;
      } else {
        // No email update; use the currently linked user
        targetUser = doctor.user ? await User.findById(doctor.user._id || doctor.user) : null;
      }

      // If we have a target user and password update requested
      if (targetUser && wantsPasswordUpdate) {
        targetUser.password = password.trim(); // hashed by model pre-save
        // keep name in sync if doctor name updated
        targetUser.name = safeBody.name || doctor.name;
        await targetUser.save();
      }

      // If we updated email and the user existed and we want to sync name:
      if (targetUser && wantsEmailUpdate) {
        // If linking to an existing user, optionally sync name as well
        targetUser.name = safeBody.name || doctor.name;
        await targetUser.save();
      }
    }

    // Apply updated doctor fields
    Object.assign(doctor, updatedFields);
    await doctor.save();

    const populated = await Doctor.findById(doctor._id).populate("user", "name email role");
    res.json(populated);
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
  getMyDoctorProfile,
  updateDoctor, // ✅ now supports email/password update
  deleteDoctor,
};

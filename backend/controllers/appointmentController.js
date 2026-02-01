// backend/controllers/appointmentController.js
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const Patient = require("../models/Patient");

// @desc    Create appointment + auto-assign doctor to patient
// @route   POST /api/appointments
// @access  Admin/Staff
const createAppointment = async (req, res) => {
  try {
    const { patient, doctor, date, startTime, endTime, status, notes } = req.body;

    if (!patient || !doctor || !date || !startTime || !endTime) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const appt = await Appointment.create({
      patient,
      doctor, // Doctor profile id
      date,
      startTime,
      endTime,
      status: status || "Pending",
      notes: notes || "",
    });

    // ✅ Auto-assign doctor to patient (so Progress page shows Assigned Doctor)
    await Patient.findByIdAndUpdate(patient, { assignedDoctor: doctor });

    const populated = await Appointment.findById(appt._id)
      .populate("patient", "name bloodGroup phone")
      .populate({
        path: "doctor",
        select: "name specialty phone user",
        populate: { path: "user", select: "name email role" },
      });

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all appointments
// @route   GET /api/appointments
// @access  Admin/Staff/Doctor
const getAppointments = async (req, res) => {
  try {
    const appts = await Appointment.find()
      .populate("patient", "name bloodGroup phone")
      .populate({
        path: "doctor",
        select: "name specialty phone user",
        populate: { path: "user", select: "name email role" },
      })
      .sort({ date: -1 });

    res.json(appts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update appointment (doctor can update only their own appointments)
// @route   PUT /api/appointments/:id
// @access  Admin/Staff/Doctor
const updateAppointment = async (req, res) => {
  try {
    const appt = await Appointment.findById(req.params.id).populate("doctor");
    if (!appt) return res.status(404).json({ message: "Appointment not found" });

    // ✅ Doctor can only update their own appointments
    if (req.user.role === "doctor") {
      const myDoctorProfile = await Doctor.findOne({ user: req.user._id }).select("_id");
      if (!myDoctorProfile) {
        return res.status(403).json({ message: "Doctor profile not linked to this account" });
      }

      const apptDoctorId =
        typeof appt.doctor === "object" ? String(appt.doctor._id) : String(appt.doctor);

      if (String(myDoctorProfile._id) !== apptDoctorId) {
        return res.status(403).json({ message: "You can only update your own appointments" });
      }
    }

    const updated = await Appointment.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate("patient", "name bloodGroup phone")
      .populate({
        path: "doctor",
        select: "name specialty phone user",
        populate: { path: "user", select: "name email role" },
      });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete appointment
// @route   DELETE /api/appointments/:id
// @access  Admin
const deleteAppointment = async (req, res) => {
  try {
    const deleted = await Appointment.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Appointment not found" });

    res.json({ message: "Appointment deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createAppointment,
  getAppointments,
  updateAppointment,
  deleteAppointment,
};

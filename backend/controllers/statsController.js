// backend/controllers/statsController.js
const Patient = require("../models/Patient");
const Doctor = require("../models/Doctor");
const Staff = require("../models/Staff");
const Appointment = require("../models/Appointment");

const getOverviewStats = async (req, res) => {
  try {
    const role = req.user?.role;

    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setHours(23, 59, 59, 999);

    // ✅ Admin: global stats
    if (role === "admin") {
      const [
        totalPatients,
        totalDoctors,
        totalStaff,
        todayAppointments,
        pendingAppointments,
      ] = await Promise.all([
        Patient.countDocuments(),
        Doctor.countDocuments(),
        Staff.countDocuments(),
        Appointment.countDocuments({ date: { $gte: start, $lte: end } }),
        Appointment.countDocuments({ status: "Pending" }),
      ]);

      return res.json({
        scope: "admin",
        totalPatients,
        totalDoctors,
        totalStaff,
        todayAppointments,
        pendingAppointments,
      });
    }

    // ✅ Staff: operational-only stats (no totals of people)
    if (role === "staff") {
      const [todayAppointments, pendingAppointments] = await Promise.all([
        Appointment.countDocuments({ date: { $gte: start, $lte: end } }),
        Appointment.countDocuments({ status: "Pending" }),
      ]);

      return res.json({
        scope: "staff",
        todayAppointments,
        pendingAppointments,
      });
    }

    // ✅ Doctor: only my stats
    if (role === "doctor") {
      const myDoctorProfile = await Doctor.findOne({ user: req.user._id }).select("_id");
      if (!myDoctorProfile) {
        return res.status(403).json({ message: "Doctor profile not linked to this account" });
      }

      const myDoctorId = myDoctorProfile._id;

      const [todayAppointments, pendingAppointments] = await Promise.all([
        Appointment.countDocuments({ doctor: myDoctorId, date: { $gte: start, $lte: end } }),
        Appointment.countDocuments({ doctor: myDoctorId, status: "Pending" }),
      ]);

      const patientIds = await Appointment.distinct("patient", { doctor: myDoctorId });

      return res.json({
        scope: "doctor",
        myPatients: patientIds.length,
        todayAppointments,
        pendingAppointments,
      });
    }

    // default
    return res.json({ scope: "limited", todayAppointments: 0, pendingAppointments: 0 });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getOverviewStats };

const Patient = require("../models/Patient");
const Doctor = require("../models/Doctor");
const Staff = require("../models/Staff");
const Appointment = require("../models/Appointment");

const getDashboardStats = async (req, res) => {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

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
    Appointment.countDocuments({
      date: { $gte: todayStart, $lte: todayEnd },
    }),
    Appointment.countDocuments({ status: "Pending" }),
  ]);

  res.json({
    totalPatients,
    totalDoctors,
    totalStaff,
    todayAppointments,
    pendingAppointments,
  });
};

module.exports = { getDashboardStats };

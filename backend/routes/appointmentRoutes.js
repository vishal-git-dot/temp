// backend/routes/appointmentRoutes.js
const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const {
  createAppointment,
  getAppointments,
  updateAppointment,
  deleteAppointment,
} = require("../controllers/appointmentController");

const router = express.Router();

router.use(protect);

// GET must point to a real function ✅
router.get("/", authorizeRoles("admin", "staff", "doctor"), getAppointments);
router.post("/", authorizeRoles("admin", "staff"), createAppointment);
router.put("/:id", authorizeRoles("admin", "staff", "doctor"), updateAppointment);
router.delete("/:id", authorizeRoles("admin"), deleteAppointment);

module.exports = router;

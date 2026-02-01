// backend/routes/doctorRoutes.js
const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const {
  createDoctor,
  getDoctors,
  getLoginEnabledDoctors,
  getMyDoctorProfile, // ✅ now defined
  updateDoctor,
  deleteDoctor,
} = require("../controllers/doctorController");

const router = express.Router();

// All doctor routes are protected
router.use(protect);

// ✅ Doctor profile linked to logged-in doctor user
router.get("/me", authorizeRoles("doctor"), getMyDoctorProfile);

// ✅ order matters: put /login-enabled BEFORE /:id
router.get("/login-enabled", authorizeRoles("admin", "doctor", "staff"), getLoginEnabledDoctors);

router.get("/", authorizeRoles("admin", "doctor", "staff"), getDoctors);
router.post("/", authorizeRoles("admin"), createDoctor);
router.put("/:id", authorizeRoles("admin"), updateDoctor);
router.delete("/:id", authorizeRoles("admin"), deleteDoctor);

module.exports = router;

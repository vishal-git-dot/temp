// backend/routes/patientRoutes.js

const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const {
  createPatient,
  getPatients,
  getPatientById,
  updatePatient,
  deletePatient,
  getPatientProgress,
  addPatientProgressNote,
} = require("../controllers/patientController");

const router = express.Router();

router.use(protect);

/*
  IMPORTANT ORDER:
  Put /:id/progress routes BEFORE /:id
  Otherwise /:id will catch "/progress" as the id value.
*/

// Progress routes (admin/doctor/staff can view, admin/doctor can add)
router.get(
  "/:id/progress",
  authorizeRoles("admin", "doctor", "staff"),
  getPatientProgress
);

router.post(
  "/:id/progress",
  authorizeRoles("admin", "doctor"),
  addPatientProgressNote
);

// Admin/Doctor/Staff can view patients
router.get("/", authorizeRoles("admin", "doctor", "staff"), getPatients);
router.get("/:id", authorizeRoles("admin", "doctor", "staff"), getPatientById);

// Admin/Staff can create/update, Admin can delete
router.post("/", authorizeRoles("admin", "staff"), createPatient);
router.put("/:id", authorizeRoles("admin", "staff"), updatePatient);
router.delete("/:id", authorizeRoles("admin"), deletePatient);

module.exports = router;

const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const { getDashboardStats } = require("../controllers/dashboardController");

const router = express.Router();

// Admin, Doctor, Staff can view dashboard stats
router.get("/", protect, authorizeRoles("admin", "doctor", "staff"), getDashboardStats);

module.exports = router;

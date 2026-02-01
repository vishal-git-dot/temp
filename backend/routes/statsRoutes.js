// backend/routes/statsRoutes.js
const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const { getOverviewStats } = require("../controllers/statsController");

const router = express.Router();

router.use(protect);

// admin/staff/doctor can view overview stats (each sees their scope)
router.get("/overview", authorizeRoles("admin", "staff", "doctor"), getOverviewStats);

module.exports = router;

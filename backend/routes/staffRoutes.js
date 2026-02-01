const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const { createStaff, getStaff, updateStaff, deleteStaff } = require("../controllers/staffController");

const router = express.Router();
router.use(protect);

router.get("/", authorizeRoles("admin"), getStaff);
router.post("/", authorizeRoles("admin"), createStaff);
router.put("/:id", authorizeRoles("admin"), updateStaff);
router.delete("/:id", authorizeRoles("admin"), deleteStaff);

module.exports = router;

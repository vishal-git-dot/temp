const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/roleMiddleware");
const {
  getUsers,
  createUserByAdmin,
  updateUser,
  deleteUser,
} = require("../controllers/adminUserController");

const router = express.Router();

router.use(protect);
router.use(adminOnly);

router.get("/", getUsers);
router.post("/", createUserByAdmin);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);

module.exports = router;

const Staff = require("../models/Staff");
const asyncHandler = require("../utils/asyncHandler");

exports.createStaff = asyncHandler(async (req, res) => {
  const staff = await Staff.create(req.body);
  res.status(201).json(staff);
});

exports.getStaff = asyncHandler(async (req, res) => {
  const staff = await Staff.find().sort({ createdAt: -1 });
  res.json(staff);
});

exports.updateStaff = asyncHandler(async (req, res) => {
  const updated = await Staff.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!updated) return res.status(404).json({ message: "Staff not found" });
  res.json(updated);
});

exports.deleteStaff = asyncHandler(async (req, res) => {
  const deleted = await Staff.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ message: "Staff not found" });
  res.json({ message: "Staff deleted" });
});

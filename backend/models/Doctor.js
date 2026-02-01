// backend/models/Doctor.js
const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      unique: true,
      sparse: true, // allows multiple docs with null user
    },

    name: { type: String, required: true },
    specialty: { type: String, required: true },
    phone: { type: String, required: true },
    department: { type: String },

    availableTimeSlots: [
      {
        day: String,
        from: String,
        to: String,
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Doctor", doctorSchema);

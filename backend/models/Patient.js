const mongoose = require("mongoose");

const patientSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true
    },
    age: {
      type: Number,
      required: true
    },
    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
      required: true
    },
    bloodGroup: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      required: true
    },
    address: {
      type: String
    },
    assignedDoctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor"
    },
    medicalHistory: [
      {
        description: String,
        date: { type: Date, default: Date.now }
      }
    ],
    progressNotes: [
  {
    note: { type: String, required: true },
    status: {
      type: String,
      enum: ["Improving", "Stable", "Critical", "Discharged"],
      default: "Stable",
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    date: { type: Date, default: Date.now },
  },
],

  },
  { timestamps: true }
);

module.exports = mongoose.model("Patient", patientSchema);

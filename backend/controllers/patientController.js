
const Patient = require("../models/Patient");

// @desc    Create patient
// @route   POST /api/patients
// @access  Admin/Staff
const createPatient = async (req, res) => {
  try {
    const patient = await Patient.create(req.body);
    res.status(201).json(patient);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all patients
// @route   GET /api/patients
// @access  Admin/Doctor/Staff
const getPatients = async (req, res) => {
  try {
    const patients = await Patient.find()
      .populate("assignedDoctor", "name specialty")
      .sort({ createdAt: -1 });

    res.json(patients);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single patient
// @route   GET /api/patients/:id
// @access  Admin/Doctor/Staff
const getPatientById = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id).populate(
      "assignedDoctor",
      "name specialty"
    );

    if (!patient) return res.status(404).json({ message: "Patient not found" });

    res.json(patient);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update patient
// @route   PUT /api/patients/:id
// @access  Admin/Staff
const updatePatient = async (req, res) => {
  try {
    const updated = await Patient.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });

    if (!updated) return res.status(404).json({ message: "Patient not found" });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete patient
// @route   DELETE /api/patients/:id
// @access  Admin
const deletePatient = async (req, res) => {
  try {
    const deleted = await Patient.findByIdAndDelete(req.params.id);

    if (!deleted) return res.status(404).json({ message: "Patient not found" });

    res.json({ message: "Patient deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get patient progress timeline
// @route   GET /api/patients/:id/progress
// @access  Admin/Doctor/Staff
const getPatientProgress = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id)
      .populate("assignedDoctor", "name specialty")
      .populate("progressNotes.doctor", "name role email");

    if (!patient) return res.status(404).json({ message: "Patient not found" });

    const progressNotes = (patient.progressNotes || []).sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    );

    res.json({
      _id: patient._id,
      name: patient.name,
      age: patient.age,
      gender: patient.gender,
      bloodGroup: patient.bloodGroup,
      phone: patient.phone,
      assignedDoctor: patient.assignedDoctor,
      progressNotes,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add patient progress note
// @route   POST /api/patients/:id/progress
// @access  Admin/Doctor
const addPatientProgressNote = async (req, res) => {
  try {
    const { note, status } = req.body;

    if (!note || !note.trim()) {
      return res.status(400).json({ message: "Progress note is required" });
    }

    const patient = await Patient.findById(req.params.id);
    if (!patient) return res.status(404).json({ message: "Patient not found" });

    patient.progressNotes = patient.progressNotes || [];
    patient.progressNotes.unshift({
      note: note.trim(),
      status: status || "Stable",
      doctor: req.user._id,
      date: new Date(),
    });

    await patient.save();

    const updated = await Patient.findById(req.params.id).populate(
      "progressNotes.doctor",
      "name role email"
    );

    const progressNotes = (updated.progressNotes || []).sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    );

    res.status(201).json({ message: "Progress note added", progressNotes });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createPatient,
  getPatients,
  getPatientById,
  updatePatient,
  deletePatient,
  getPatientProgress,
  addPatientProgressNote,
};

const Specialization = require('../models/specializationModel');

// @desc    Create a new specialization
// @route   POST /api/specializations
// @access  Private/Admin
const createSpecialization = async (req, res) => {
  try {
    const { code, name, description } = req.body;

    // Check if specialization with the same code already exists
    const specializationExists = await Specialization.findOne({ code });
    if (specializationExists) {
      res.status(400);
      throw new Error('Specialization with this code already exists');
    }

    // Create new specialization
    const specialization = await Specialization.create({
      code,
      name,
      description,
    });

    if (specialization) {
      res.status(201).json(specialization);
    } else {
      res.status(400);
      throw new Error('Invalid specialization data');
    }
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Get all specializations
// @route   GET /api/specializations
// @access  Private/Admin
const getSpecializations = async (req, res) => {
  try {
    const specializations = await Specialization.find({}).sort({ code: 1 });
    res.json(specializations);
  } catch (error) {
    res.status(500);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Get specialization by ID
// @route   GET /api/specializations/:id
// @access  Private/Admin
const getSpecializationById = async (req, res) => {
  try {
    const specialization = await Specialization.findById(req.params.id);

    if (specialization) {
      res.json(specialization);
    } else {
      res.status(404);
      throw new Error('Specialization not found');
    }
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Update specialization
// @route   PUT /api/specializations/:id
// @access  Private/Admin
const updateSpecialization = async (req, res) => {
  try {
    const { code, name, description } = req.body;
    const specialization = await Specialization.findById(req.params.id);

    if (!specialization) {
      res.status(404);
      throw new Error('Specialization not found');
    }

    // If code is being changed, check if it's unique
    if (code && code !== specialization.code) {
      const specializationWithCode = await Specialization.findOne({ code });
      if (specializationWithCode) {
        res.status(400);
        throw new Error('Specialization with this code already exists');
      }
    }

    // Update specialization
    specialization.code = code || specialization.code;
    specialization.name = name || specialization.name;
    specialization.description = description !== undefined ? description : specialization.description;

    const updatedSpecialization = await specialization.save();
    res.json(updatedSpecialization);
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Delete specialization
// @route   DELETE /api/specializations/:id
// @access  Private/Admin
const deleteSpecialization = async (req, res) => {
  try {
    const specialization = await Specialization.findById(req.params.id);

    if (!specialization) {
      res.status(404);
      throw new Error('Specialization not found');
    }

    await Specialization.deleteOne({ _id: req.params.id });
    res.json({ message: 'Specialization removed' });
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

module.exports = {
  createSpecialization,
  getSpecializations,
  getSpecializationById,
  updateSpecialization,
  deleteSpecialization,
};

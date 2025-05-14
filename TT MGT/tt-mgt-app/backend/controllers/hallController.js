const Hall = require('../models/hallModel');

// @desc    Create a new hall
// @route   POST /api/halls
// @access  Private/Admin
const createHall = async (req, res) => {
  try {
    const { name, capacity, type, building, description, availabilitySchedule } = req.body;

    // Check if hall with the same name already exists
    const hallExists = await Hall.findOne({ name });
    if (hallExists) {
      res.status(400);
      throw new Error('Hall with this name already exists');
    }

    // Validate capacity for lecture halls
    if (type === 'lecture' && capacity > 10) {
      res.status(400);
      throw new Error('Lecture halls must have a capacity of maximum 10');
    }

    // Validate capacity for labs
    if (type === 'lab' && capacity > 10) {
      res.status(400);
      throw new Error('Labs must have a capacity of maximum 10');
    }

    // Create new hall
    const hall = await Hall.create({
      name,
      capacity,
      type,
      building,
      description,
      availabilitySchedule: availabilitySchedule || undefined,
    });

    if (hall) {
      res.status(201).json(hall);
    } else {
      res.status(400);
      throw new Error('Invalid hall data');
    }
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Get all halls
// @route   GET /api/halls
// @access  Private/Admin
const getHalls = async (req, res) => {
  try {
    const halls = await Hall.find({}).sort({ name: 1 });
    res.json(halls);
  } catch (error) {
    res.status(500);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Get hall by ID
// @route   GET /api/halls/:id
// @access  Private/Admin
const getHallById = async (req, res) => {
  try {
    const hall = await Hall.findById(req.params.id);

    if (hall) {
      res.json(hall);
    } else {
      res.status(404);
      throw new Error('Hall not found');
    }
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Update hall
// @route   PUT /api/halls/:id
// @access  Private/Admin
const updateHall = async (req, res) => {
  try {
    const { name, capacity, type, building, description, availabilitySchedule } = req.body;
    const hall = await Hall.findById(req.params.id);

    if (!hall) {
      res.status(404);
      throw new Error('Hall not found');
    }

    // If name is being changed, check if it's unique
    if (name && name !== hall.name) {
      const hallWithSameName = await Hall.findOne({ name });
      if (hallWithSameName) {
        res.status(400);
        throw new Error('Hall with this name already exists');
      }
    }

    // Validate capacity for lecture halls
    if ((type === 'lecture' || (hall.type === 'lecture' && !type)) && capacity && capacity > 10) {
      res.status(400);
      throw new Error('Lecture halls must have a capacity of maximum 10');
    }

    // Validate capacity for labs
    if ((type === 'lab' || (hall.type === 'lab' && !type)) && capacity && capacity > 10) {
      res.status(400);
      throw new Error('Labs must have a capacity of maximum 10');
    }

    // Update hall
    hall.name = name || hall.name;
    hall.capacity = capacity || hall.capacity;
    hall.type = type || hall.type;
    hall.building = building || hall.building;
    hall.description = description !== undefined ? description : hall.description;

    if (availabilitySchedule) {
      hall.availabilitySchedule = availabilitySchedule;
    }

    const updatedHall = await hall.save();
    res.json(updatedHall);
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Delete hall
// @route   DELETE /api/halls/:id
// @access  Private/Admin
const deleteHall = async (req, res) => {
  try {
    const hall = await Hall.findById(req.params.id);

    if (!hall) {
      res.status(404);
      throw new Error('Hall not found');
    }

    await Hall.deleteOne({ _id: req.params.id });
    res.json({ message: 'Hall removed' });
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

module.exports = {
  createHall,
  getHalls,
  getHallById,
  updateHall,
  deleteHall,
};

const Staff = require('../models/staffModel2');
const jwt = require('jsonwebtoken');

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Register a new staff member
// @route   POST /api/staff
// @access  Private/Admin
const registerStaff = async (req, res) => {
  try {
    const { fullName, email, password, staffType, specialization } = req.body;

    // Check if staff exists
    const staffExists = await Staff.findOne({ email });

    if (staffExists) {
      res.status(400);
      throw new Error('Staff already exists');
    }

    // Generate staff ID
    const staffId = await Staff.generateStaffId();

    // Create staff
    const staff = await Staff.create({
      staffId,
      fullName,
      email,
      password,
      staffType,
      specialization,
      availability: {
        monday: [],
        tuesday: [],
        wednesday: [],
        thursday: [],
        friday: []
      }
    });

    if (staff) {
      res.status(201).json({
        _id: staff._id,
        staffId: staff.staffId,
        fullName: staff.fullName,
        titleName: staff.titleName,
        email: staff.email,
        staffType: staff.staffType,
        specialization: staff.specialization,
        availability: staff.availability
      });
    } else {
      res.status(400);
      throw new Error('Invalid staff data');
    }
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Get all staff
// @route   GET /api/staff
// @access  Private/Admin
const getStaff = async (req, res) => {
  try {
    const staff = await Staff.find({});
    res.json(staff);
  } catch (error) {
    res.status(500);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Get staff by ID
// @route   GET /api/staff/:id
// @access  Private/Admin
const getStaffById = async (req, res) => {
  try {
    const staff = await Staff.findById(req.params.id);

    if (staff) {
      res.json(staff);
    } else {
      res.status(404);
      throw new Error('Staff not found');
    }
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Update staff
// @route   PUT /api/staff/:id
// @access  Private/Admin
const updateStaff = async (req, res) => {
  try {
    const { fullName, email, staffType, specialization } = req.body;

    const staff = await Staff.findById(req.params.id);

    if (!staff) {
      res.status(404);
      throw new Error('Staff not found');
    }

    // Update staff fields
    staff.fullName = fullName || staff.fullName;
    staff.email = email || staff.email;
    staff.staffType = staffType || staff.staffType;
    staff.specialization = specialization || staff.specialization;

    // Update password if provided
    if (req.body.password) {
      staff.password = req.body.password;
    }

    const updatedStaff = await staff.save();

    res.json({
      _id: updatedStaff._id,
      staffId: updatedStaff.staffId,
      fullName: updatedStaff.fullName,
      titleName: updatedStaff.titleName,
      email: updatedStaff.email,
      staffType: updatedStaff.staffType,
      specialization: updatedStaff.specialization,
      availability: updatedStaff.availability
    });
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Delete staff
// @route   DELETE /api/staff/:id
// @access  Private/Admin
const deleteStaff = async (req, res) => {
  try {
    const staff = await Staff.findById(req.params.id);

    if (!staff) {
      res.status(404);
      throw new Error('Staff not found');
    }

    await staff.remove();
    res.json({ message: 'Staff removed' });
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Update staff availability
// @route   PUT /api/staff/:id/availability
// @access  Private/Admin
const updateStaffAvailability = async (req, res) => {
  try {
    console.log('updateStaffAvailability called with params:', req.params);
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    
    const { availability } = req.body;
    
    if (!availability) {
      console.error('No availability data in request body');
      res.status(400);
      throw new Error('No availability data provided');
    }
    
    const staff = await Staff.findById(req.params.id);
    console.log('Found staff:', staff ? staff._id.toString() : 'Not found');

    if (!staff) {
      console.error('Staff not found with ID:', req.params.id);
      res.status(404);
      throw new Error('Staff not found');
    }

    // Validate availability data
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
    
    days.forEach(day => {
      if (availability[day] && Array.isArray(availability[day])) {
        // Validate each time slot
        availability[day].forEach(slot => {
          if (!slot.start || !slot.end) {
            res.status(400);
            throw new Error(`Invalid time slot for ${day}: start and end times are required`);
          }
          
          // Parse times for validation
          const startParts = slot.start.match(/(\d+):(\d+)\s*(AM|PM)/i);
          const endParts = slot.end.match(/(\d+):(\d+)\s*(AM|PM)/i);
          
          if (!startParts || !endParts) {
            res.status(400);
            throw new Error(`Invalid time format. Use format like "9:00 AM"`);
          }
          
          // Convert to 24-hour format for comparison
          const startHour = parseInt(startParts[1]) + (startParts[3].toUpperCase() === 'PM' && parseInt(startParts[1]) !== 12 ? 12 : 0);
          const startMinute = parseInt(startParts[2]);
          
          const endHour = parseInt(endParts[1]) + (endParts[3].toUpperCase() === 'PM' && parseInt(endParts[1]) !== 12 ? 12 : 0);
          const endMinute = parseInt(endParts[2]);
          
          const startTime = new Date();
          startTime.setHours(startHour, startMinute, 0);
          
          const endTime = new Date();
          endTime.setHours(endHour, endMinute, 0);
          
          if (endTime <= startTime) {
            res.status(400);
            throw new Error(`End time must be after start time for ${day}`);
          }
          
          // Check if times are within 9 AM to 5 PM range
          const nineAM = new Date();
          nineAM.setHours(9, 0, 0);
          
          const fivePM = new Date();
          fivePM.setHours(17, 0, 0);
          
          if (startTime < nineAM || startTime > fivePM || endTime < nineAM || endTime > fivePM) {
            res.status(400);
            throw new Error(`Time slots must be within working hours (9 AM to 5 PM) for ${day}`);
          }
        });
      }
    });
    
    // Update availability
    const updatedStaff = await Staff.updateAvailability(req.params.id, availability);
    
    if (!updatedStaff) {
      res.status(500);
      throw new Error('Failed to update availability');
    }
    
    console.log('Updated staff availability:', JSON.stringify(updatedStaff.availability, null, 2));
    
    res.json({
      message: 'Availability updated successfully',
      availability: updatedStaff.availability
    });
  } catch (error) {
    console.error('Error updating availability:', error);
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Add time slot to staff availability
// @route   POST /api/staff/:id/availability/:day
// @access  Private/Admin
const addTimeSlot = async (req, res) => {
  try {
    const { day } = req.params;
    const { start, end } = req.body;
    
    if (!start || !end) {
      res.status(400);
      throw new Error('Start and end times are required');
    }
    
    const updatedStaff = await Staff.addTimeSlot(req.params.id, day.toLowerCase(), { start, end });
    
    if (!updatedStaff) {
      res.status(404);
      throw new Error('Staff not found');
    }
    
    res.json({
      message: `Time slot added to ${day}`,
      availability: updatedStaff.availability
    });
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Remove time slot from staff availability
// @route   DELETE /api/staff/:id/availability/:day/:slotId
// @access  Private/Admin
const removeTimeSlot = async (req, res) => {
  try {
    const { day, slotId } = req.params;
    
    const updatedStaff = await Staff.removeTimeSlot(req.params.id, day.toLowerCase(), slotId);
    
    if (!updatedStaff) {
      res.status(404);
      throw new Error('Staff not found');
    }
    
    res.json({
      message: `Time slot removed from ${day}`,
      availability: updatedStaff.availability
    });
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Authenticate staff & get token
// @route   POST /api/staff/login
// @access  Public
const authStaff = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if staff exists
    const staff = await Staff.findOne({ email });

    if (staff && (await staff.matchPassword(password))) {
      res.json({
        _id: staff._id,
        staffId: staff.staffId,
        fullName: staff.fullName,
        titleName: staff.titleName,
        email: staff.email,
        staffType: staff.staffType,
        specialization: staff.specialization,
        token: generateToken(staff._id),
      });
    } else {
      res.status(401);
      throw new Error('Invalid email or password');
    }
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

module.exports = {
  registerStaff,
  getStaff,
  getStaffById,
  updateStaff,
  deleteStaff,
  updateStaffAvailability,
  addTimeSlot,
  removeTimeSlot,
  authStaff,
};

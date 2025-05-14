const Staff = require('../models/staffModel');
const generateToken = require('../utils/generateToken');

// @desc    Register a new staff
// @route   POST /api/staff
// @access  Private/Admin
const registerStaff = async (req, res) => {
  try {
    const { name, email, password, type, specialization, availability } = req.body;

    console.log('registerStaff called with data:', JSON.stringify(req.body, null, 2));

    // Check if staff with the same email already exists
    const staffExists = await Staff.findOne({ email });
    if (staffExists) {
      res.status(400);
      throw new Error('Staff with this email already exists');
    }

    // Generate a unique staff ID
    let staffId;
    try {
      staffId = await Staff.generateStaffId();
      console.log(`Generated unique staff ID: ${staffId}`);
    } catch (idError) {
      console.error('Error generating staff ID:', idError);
      res.status(500);
      throw new Error('Failed to generate a unique staff ID. Please try again.');
    }

    // Initialize availability structure
    let availabilityData = {
      monday: [],
      tuesday: [],
      wednesday: [],
      thursday: [],
      friday: []
    };

    // Use provided availability data if it exists
    if (availability) {
      console.log('Using provided availability data:', JSON.stringify(availability, null, 2));

      // Ensure all days are included
      const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
      days.forEach(day => {
        if (availability[day] && Array.isArray(availability[day])) {
          availabilityData[day] = availability[day];
        }
      });
    }

    console.log('Final availability data for staff creation:', JSON.stringify(availabilityData, null, 2));

    // Create new staff with the availability structure
    console.log('Creating staff with data:');
    console.log('- staffId:', staffId);
    console.log('- name:', name);
    console.log('- email:', email);
    console.log('- type:', type);
    console.log('- specialization:', specialization);
    console.log('- availability:', JSON.stringify(availabilityData, null, 2));

    const staff = await Staff.create({
      staffId,
      name,
      email,
      password,
      type,
      specialization,
      availability: availabilityData,
    });

    console.log('Staff created successfully!');
    console.log('Staff data:', JSON.stringify(staff, null, 2));

    if (staff) {
      res.status(201).json({
        _id: staff._id,
        staffId: staff.staffId,
        name: staff.name,
        email: staff.email,
        type: staff.type,
        specialization: staff.specialization,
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
    const staff = await Staff.find({}).select('-password');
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
    const staff = await Staff.findById(req.params.id).select('-password');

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
    const { name, email, type, specialization, password } = req.body;
    const staff = await Staff.findById(req.params.id);

    if (!staff) {
      res.status(404);
      throw new Error('Staff not found');
    }

    // If email is being changed, check if it's unique
    if (email && email !== staff.email) {
      const staffWithEmail = await Staff.findOne({ email });
      if (staffWithEmail) {
        res.status(400);
        throw new Error('Staff with this email already exists');
      }
    }

    // Update staff
    staff.name = name || staff.name;
    staff.email = email || staff.email;
    staff.type = type || staff.type;
    staff.specialization = specialization || staff.specialization;

    // Only update password if provided
    if (password) {
      staff.password = password;
    }

    const updatedStaff = await staff.save();

    res.json({
      _id: updatedStaff._id,
      staffId: updatedStaff.staffId,
      name: updatedStaff.name,
      email: updatedStaff.email,
      type: updatedStaff.type,
      specialization: updatedStaff.specialization,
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

    await Staff.deleteOne({ _id: req.params.id });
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

    console.log('Received availability data:', JSON.stringify(availability, null, 2));

    const staff = await Staff.findById(req.params.id);
    console.log('Found staff:', staff ? staff._id.toString() : 'Not found');

    if (!staff) {
      console.error('Staff not found with ID:', req.params.id);
      res.status(404);
      throw new Error('Staff not found');
    }

    // Validate availability data
    console.log('Validating availability data');

    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
    let hasTimeSlots = false;

    // Check if any day has time slots
    for (const day of days) {
      if (availability[day] && Array.isArray(availability[day]) && availability[day].length > 0) {
        hasTimeSlots = true;
        console.log(`Found ${availability[day].length} time slots for ${day}`);

        // Validate each time slot
        for (const slot of availability[day]) {
          console.log('Validating slot:', JSON.stringify(slot, null, 2));

          if (!slot.start || !slot.end) {
            console.error('Invalid slot data:', JSON.stringify(slot, null, 2));
            res.status(400);
            throw new Error(`All time slot fields are required for ${day}`);
          }

          // Parse time strings
          let startHour, startMinute, endHour, endMinute;

          // Handle 12-hour format (e.g., "9:00 AM")
          if (slot.start.includes('AM') || slot.start.includes('PM')) {
            [startHour, startMinute] = parseTimeString(slot.start);
            [endHour, endMinute] = parseTimeString(slot.end);
          } else {
            // Handle 24-hour format (e.g., "09:00")
            const startParts = slot.start.split(':');
            const endParts = slot.end.split(':');

            startHour = parseInt(startParts[0]);
            startMinute = parseInt(startParts[1]);
            endHour = parseInt(endParts[0]);
            endMinute = parseInt(endParts[1]);
          }

          console.log(`Parsed times - Start: ${startHour}:${startMinute}, End: ${endHour}:${endMinute}`);

          // Check if end time is after start time
          if (endHour < startHour || (endHour === startHour && endMinute <= startMinute)) {
            console.error('End time must be after start time:', slot.start, slot.end);
            res.status(400);
            throw new Error(`End time must be after start time for ${day}`);
          }

          // Log the parsed times for debugging
          console.log(`Validating time slot - Day: ${day}, Start: ${startHour}:${startMinute}, End: ${endHour}:${endMinute}`);

          // Check if times are within 9 AM to 5 PM range
          // For 24-hour format, we need to check the hour directly
          if (slot.start.includes('AM') || slot.start.includes('PM')) {
            // For 12-hour format, we've already converted to 24-hour in parseTimeString
            if (startHour < 9 || startHour > 17 || endHour < 9 || endHour > 17) {
              console.error('Time slots must be within working hours:', slot.start, slot.end);
              res.status(400);
              throw new Error(`Time slots must be within working hours (9 AM to 5 PM) for ${day}`);
            }
          } else {
            // For 24-hour format, we need to check the hour directly
            const startHourInt = parseInt(slot.start.split(':')[0]);
            const endHourInt = parseInt(slot.end.split(':')[0]);

            if (startHourInt < 9 || startHourInt > 17 || endHourInt < 9 || endHourInt > 17) {
              console.error('Time slots must be within working hours:', slot.start, slot.end);
              res.status(400);
              throw new Error(`Time slots must be within working hours (9 AM to 5 PM) for ${day}`);
            }
          }

          // Special case for 5 PM - only allow as end time
          if (endHour === 17 && endMinute > 0) {
            console.error('End time cannot be after 5 PM:', slot.end);
            res.status(400);
            throw new Error(`End time cannot be after 5 PM for ${day}`);
          }
        }
      }
    }

    if (hasTimeSlots) {
      // Update availability using the static method
      console.log('Updating staff availability with new data');

      try {
        const updatedStaff = await Staff.updateAvailability(req.params.id, availability);
        console.log('Updated staff availability:', JSON.stringify(updatedStaff.availability, null, 2));

        // Double-check that the data was saved
        const verifyStaff = await Staff.findById(req.params.id);
        console.log('Verified staff availability after save:', JSON.stringify(verifyStaff.availability, null, 2));

        // Get formatted availability
        const formattedAvailability = verifyStaff.getFormattedAvailability();
        console.log('Formatted availability:', formattedAvailability);

        res.json({
          message: 'Availability updated successfully',
          availability: verifyStaff.availability,
          formattedAvailability
        });
      } catch (saveError) {
        console.error('Error saving staff:', saveError);
        res.status(500);
        throw new Error(`Error saving staff: ${saveError.message}`);
      }
    } else {
      // If no time slots provided, clear availability
      console.log('No valid time slots provided, clearing availability');

      const emptyAvailability = {
        monday: [],
        tuesday: [],
        wednesday: [],
        thursday: [],
        friday: []
      };

      try {
        const updatedStaff = await Staff.updateAvailability(req.params.id, emptyAvailability);
        console.log('Cleared staff availability:', JSON.stringify(updatedStaff.availability, null, 2));

        res.json({
          message: 'Availability cleared successfully',
          availability: updatedStaff.availability
        });
      } catch (saveError) {
        console.error('Error clearing staff availability:', saveError);
        res.status(500);
        throw new Error(`Error clearing staff availability: ${saveError.message}`);
      }
    }

    // Helper function to parse time string in 12-hour format
    function parseTimeString(timeStr) {
      const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
      if (!match) return [0, 0];

      let hours = parseInt(match[1]);
      const minutes = parseInt(match[2]);
      const period = match[3].toUpperCase();

      // Convert to 24-hour format
      if (period === 'PM' && hours < 12) {
        hours += 12;
      } else if (period === 'AM' && hours === 12) {
        hours = 0;
      }

      return [hours, minutes];
    }
  } catch (error) {
    console.error('Error updating availability:', error);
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

    // Prevent admin credentials from being used to log in as staff
    if (email === 'admin@gmail.com' && password === 'admin1234') {
      console.log('Admin credentials used for staff login. Access denied.');
      res.status(403);
      throw new Error('Admin credentials can only be used to log in as admin');
    }

    // Check if staff exists
    const staff = await Staff.findOne({ email });

    if (staff && (await staff.matchPassword(password))) {
      res.json({
        _id: staff._id,
        staffId: staff.staffId,
        name: staff.name,
        email: staff.email,
        type: staff.type,
        specialization: staff.specialization,
        role: 'staff', // Explicitly set role to staff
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

// Using the shared generateToken utility

module.exports = {
  registerStaff,
  getStaff,
  getStaffById,
  updateStaff,
  deleteStaff,
  updateStaffAvailability,
  authStaff,
};

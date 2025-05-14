const Staff = require('../models/staffModel');
const generateToken = require('../utils/generateToken');

// @desc    Authenticate staff & get token
// @route   POST /api/staff-auth/login
// @access  Public
const authStaff = async (req, res) => {
  try {
    console.log('Staff login attempt:', req.body);
    const { email, password } = req.body;

    // Prevent admin credentials from being used to log in as staff
    if (email === 'admin@gmail.com' && password === 'admin1234') {
      console.log('Admin credentials used for staff login. Access denied.');
      res.status(403);
      throw new Error('Admin credentials can only be used to log in as admin');
    }

    // Check if staff exists
    console.log('Looking for staff with email:', email);
    const staff = await Staff.findOne({ email });

    if (!staff) {
      console.log('Staff not found with email:', email);
      res.status(401);
      throw new Error('Invalid email or password');
    }

    console.log('Staff found:', staff.name, 'with ID:', staff.staffId);

    // Check if password matches
    if (staff && (await staff.matchPassword(password))) {
      console.log('Password matches, login successful');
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
      console.log('Password does not match');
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

// @desc    Get staff profile
// @route   GET /api/staff-auth/profile
// @access  Private/Staff
const getStaffProfile = async (req, res) => {
  try {
    const staff = await Staff.findById(req.user._id);

    if (staff) {
      res.json({
        _id: staff._id,
        staffId: staff.staffId,
        name: staff.name,
        email: staff.email,
        type: staff.type,
        specialization: staff.specialization,
        availability: staff.availability
      });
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

module.exports = {
  authStaff,
  getStaffProfile,
};

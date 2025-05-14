const User = require('../models/userModel');
const generateToken = require('../utils/generateToken');

// @desc    Register a new user
// @route   POST /api/users
// @access  Public
const registerUser = async (req, res) => {
  const { email, password, firstName, lastName, role } = req.body;

  // Check if user already exists
  const userExists = await User.findOne({ email });

  if (userExists) {
    res.status(400);
    throw new Error('User already exists');
  }

  // Create new user
  const user = await User.create({
    email,
    password,
    firstName,
    lastName,
    role: role || 'student', // Default to student if no role provided
  });

  if (user) {
    res.status(201).json({
      _id: user._id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      token: generateToken(user._id),
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data');
  }
};

// @desc    Auth user & get token
// @route   POST /api/users/login
// @access  Public
const loginUser = async (req, res) => {
  const { email, password, role } = req.body;

  console.log(`Login attempt for email: ${email}, requested role: ${role || 'not specified'}`);

  // Special case for admin login - only allow admin role
  if (email === 'admin@gmail.com' && password === 'admin1234') {
    // If role is specified and not admin, reject the login
    if (role && role !== 'admin') {
      console.log(`Admin credentials used with non-admin role (${role}). Access denied.`);
      res.status(403);
      throw new Error('Admin credentials can only be used to log in as admin');
    }

    console.log('Admin login successful via hardcoded credentials');

    // Use a fixed ID for admin to ensure consistent token generation
    const adminId = 'admin-id-123456';

    return res.json({
      _id: adminId,
      email: 'admin@gmail.com',
      firstName: 'Admin',
      lastName: 'User',
      role: 'admin',
      token: generateToken(adminId),
    });
  }

  try {
    // Find user by email
    const user = await User.findOne({ email });

    // Check if user exists and password matches
    if (user && (await user.matchPassword(password))) {
      console.log(`Login successful for user: ${user.email}, Role: ${user.role}`);

      res.json({
        _id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      console.log(`Login failed for email: ${email} - Invalid credentials`);
      res.status(401);
      throw new Error('Invalid email or password');
    }
  } catch (error) {
    console.error(`Error during login for email ${email}:`, error);
    res.status(500);
    throw new Error('Server error during login');
  }
};

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user) {
    res.json({
      _id: user._id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
    });
  } else {
    res.status(404);
    throw new Error('User not found');
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user) {
    user.firstName = req.body.firstName || user.firstName;
    user.lastName = req.body.lastName || user.lastName;
    user.email = req.body.email || user.email;

    if (req.body.password) {
      user.password = req.body.password;
    }

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      email: updatedUser.email,
      firstName: updatedUser.firstName,
      lastName: updatedUser.lastName,
      role: updatedUser.role,
      token: generateToken(updatedUser._id),
    });
  } else {
    res.status(404);
    throw new Error('User not found');
  }
};

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
const getUsers = async (req, res) => {
  const users = await User.find({}).select('-password');
  res.json(users);
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  getUsers,
};

const StaffProfile = require('../models/staffProfileModel');
const User = require('../models/userModel');

// @desc    Create a new staff profile
// @route   POST /api/staff-profiles
// @access  Private/Admin
const createStaffProfile = async (req, res) => {
  try {
    const { 
      userId, 
      type, 
      assignedSpecializations, 
      availability, 
      maxHoursPerWeek,
      bio,
      contactNumber,
      office
    } = req.body;

    // Check if user exists and is a staff member
    const user = await User.findById(userId);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    if (user.role !== 'staff') {
      res.status(400);
      throw new Error('User is not a staff member');
    }

    // Check if staff profile already exists for this user
    const existingProfile = await StaffProfile.findOne({ user: userId });
    if (existingProfile) {
      res.status(400);
      throw new Error('Staff profile already exists for this user');
    }

    // Generate a unique staff ID
    const staffId = await StaffProfile.generateStaffId(type, user.firstName, user.lastName);

    // Create new staff profile
    const staffProfile = await StaffProfile.create({
      user: userId,
      staffId,
      type,
      assignedSpecializations: assignedSpecializations || [],
      availability: availability || { days: [], hours: [] },
      maxHoursPerWeek: maxHoursPerWeek || 40,
      bio,
      contactNumber,
      office
    });

    if (staffProfile) {
      // Populate user and specialization details
      const populatedProfile = await StaffProfile.findById(staffProfile._id)
        .populate('user', 'firstName lastName email')
        .populate('assignedSpecializations', 'code name');

      res.status(201).json(populatedProfile);
    } else {
      res.status(400);
      throw new Error('Invalid staff profile data');
    }
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Get all staff profiles
// @route   GET /api/staff-profiles
// @access  Private/Admin
const getStaffProfiles = async (req, res) => {
  try {
    const staffProfiles = await StaffProfile.find({})
      .populate('user', 'firstName lastName email')
      .populate('assignedSpecializations', 'code name')
      .sort({ createdAt: -1 });
    
    res.json(staffProfiles);
  } catch (error) {
    res.status(500);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Get staff profile by ID
// @route   GET /api/staff-profiles/:id
// @access  Private/Admin
const getStaffProfileById = async (req, res) => {
  try {
    const staffProfile = await StaffProfile.findById(req.params.id)
      .populate('user', 'firstName lastName email')
      .populate('assignedSpecializations', 'code name');

    if (staffProfile) {
      res.json(staffProfile);
    } else {
      res.status(404);
      throw new Error('Staff profile not found');
    }
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Get staff profile by user ID
// @route   GET /api/staff-profiles/user/:userId
// @access  Private/Admin or Staff (own profile)
const getStaffProfileByUserId = async (req, res) => {
  try {
    const userId = req.params.userId;
    
    // Check if the requesting user is the same as the profile user or is an admin
    if (req.user.role !== 'admin' && req.user.id !== userId) {
      res.status(403);
      throw new Error('Not authorized to access this profile');
    }
    
    const staffProfile = await StaffProfile.findOne({ user: userId })
      .populate('user', 'firstName lastName email')
      .populate('assignedSpecializations', 'code name');

    if (staffProfile) {
      res.json(staffProfile);
    } else {
      res.status(404);
      throw new Error('Staff profile not found');
    }
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Update staff profile
// @route   PUT /api/staff-profiles/:id
// @access  Private/Admin
const updateStaffProfile = async (req, res) => {
  try {
    const { 
      type, 
      assignedSpecializations, 
      availability, 
      maxHoursPerWeek,
      bio,
      contactNumber,
      office
    } = req.body;
    
    const staffProfile = await StaffProfile.findById(req.params.id);

    if (!staffProfile) {
      res.status(404);
      throw new Error('Staff profile not found');
    }

    // Update staff profile
    staffProfile.type = type || staffProfile.type;
    
    if (assignedSpecializations) {
      staffProfile.assignedSpecializations = assignedSpecializations;
    }
    
    if (availability) {
      staffProfile.availability = availability;
    }
    
    if (maxHoursPerWeek) {
      staffProfile.maxHoursPerWeek = maxHoursPerWeek;
    }
    
    staffProfile.bio = bio !== undefined ? bio : staffProfile.bio;
    staffProfile.contactNumber = contactNumber !== undefined ? contactNumber : staffProfile.contactNumber;
    staffProfile.office = office !== undefined ? office : staffProfile.office;

    const updatedStaffProfile = await staffProfile.save();
    
    // Populate user and specialization details
    const populatedProfile = await StaffProfile.findById(updatedStaffProfile._id)
      .populate('user', 'firstName lastName email')
      .populate('assignedSpecializations', 'code name');
    
    res.json(populatedProfile);
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Delete staff profile
// @route   DELETE /api/staff-profiles/:id
// @access  Private/Admin
const deleteStaffProfile = async (req, res) => {
  try {
    const staffProfile = await StaffProfile.findById(req.params.id);

    if (!staffProfile) {
      res.status(404);
      throw new Error('Staff profile not found');
    }

    await StaffProfile.deleteOne({ _id: req.params.id });
    res.json({ message: 'Staff profile removed' });
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Update staff availability
// @route   PUT /api/staff-profiles/:id/availability
// @access  Private/Admin or Staff (own profile)
const updateStaffAvailability = async (req, res) => {
  try {
    const { availability } = req.body;
    
    const staffProfile = await StaffProfile.findById(req.params.id);

    if (!staffProfile) {
      res.status(404);
      throw new Error('Staff profile not found');
    }
    
    // Check if the requesting user is the same as the profile user or is an admin
    if (req.user.role !== 'admin' && req.user.id !== staffProfile.user.toString()) {
      res.status(403);
      throw new Error('Not authorized to update this profile');
    }

    // Update availability
    staffProfile.availability = availability;

    const updatedStaffProfile = await staffProfile.save();
    
    res.json({
      message: 'Availability updated successfully',
      availability: updatedStaffProfile.availability
    });
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

module.exports = {
  createStaffProfile,
  getStaffProfiles,
  getStaffProfileById,
  getStaffProfileByUserId,
  updateStaffProfile,
  deleteStaffProfile,
  updateStaffAvailability,
};

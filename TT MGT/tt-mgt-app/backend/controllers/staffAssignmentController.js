const StaffAssignment = require('../models/staffAssignmentModel');
const StaffProfile = require('../models/staffProfileModel');
const Course = require('../models/courseModel');
const Hall = require('../models/hallModel');

// @desc    Create a new staff assignment
// @route   POST /api/staff-assignments
// @access  Private/Admin
const createStaffAssignment = async (req, res) => {
  try {
    const { 
      staff, 
      course, 
      assignmentType, 
      academicYear, 
      semester, 
      group,
      schedule 
    } = req.body;

    // Check if staff profile exists
    const staffProfile = await StaffProfile.findById(staff);
    if (!staffProfile) {
      res.status(404);
      throw new Error('Staff profile not found');
    }

    // Check if course exists
    const courseDoc = await Course.findById(course);
    if (!courseDoc) {
      res.status(404);
      throw new Error('Course not found');
    }

    // Check if assignment type is valid for the staff type
    if (
      (assignmentType === 'lecture' && staffProfile.type === 'lab-instructor') ||
      (assignmentType === 'lab' && staffProfile.type === 'lecturer')
    ) {
      res.status(400);
      throw new Error(`This staff member cannot be assigned as a ${assignmentType} instructor`);
    }

    // Check if assignment type is valid for the course type
    if (
      (assignmentType === 'lecture' && courseDoc.type === 'lab') ||
      (assignmentType === 'lab' && courseDoc.type === 'lecture')
    ) {
      res.status(400);
      throw new Error(`This course does not have ${assignmentType} hours`);
    }

    // Validate halls
    for (const item of schedule) {
      const hall = await Hall.findById(item.hall);
      if (!hall) {
        res.status(404);
        throw new Error(`Hall with ID ${item.hall} not found`);
      }

      // Check if hall type matches assignment type
      if (
        (assignmentType === 'lecture' && hall.type === 'lab') ||
        (assignmentType === 'lab' && hall.type === 'lecture')
      ) {
        res.status(400);
        throw new Error(`Hall ${hall.name} is not suitable for ${assignmentType}`);
      }
    }

    // Check for schedule conflicts
    const conflicts = await StaffAssignment.checkConflicts(staff, schedule);
    if (conflicts.length > 0) {
      res.status(400);
      throw new Error('Schedule conflicts detected. Please choose a different time or day.');
    }

    // Create new staff assignment
    const staffAssignment = await StaffAssignment.create({
      staff,
      course,
      assignmentType,
      academicYear,
      semester,
      group,
      schedule
    });

    if (staffAssignment) {
      // Populate details
      const populatedAssignment = await StaffAssignment.findById(staffAssignment._id)
        .populate({
          path: 'staff',
          select: 'staffId type',
          populate: {
            path: 'user',
            select: 'firstName lastName email'
          }
        })
        .populate('course', 'code name type')
        .populate('schedule.hall', 'name type capacity');
        
      res.status(201).json(populatedAssignment);
    } else {
      res.status(400);
      throw new Error('Invalid staff assignment data');
    }
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Get all staff assignments
// @route   GET /api/staff-assignments
// @access  Private/Admin
const getStaffAssignments = async (req, res) => {
  try {
    const staffAssignments = await StaffAssignment.find({})
      .populate({
        path: 'staff',
        select: 'staffId type',
        populate: {
          path: 'user',
          select: 'firstName lastName email'
        }
      })
      .populate('course', 'code name type')
      .populate('schedule.hall', 'name type capacity')
      .sort({ createdAt: -1 });
    
    res.json(staffAssignments);
  } catch (error) {
    res.status(500);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Get staff assignment by ID
// @route   GET /api/staff-assignments/:id
// @access  Private/Admin
const getStaffAssignmentById = async (req, res) => {
  try {
    const staffAssignment = await StaffAssignment.findById(req.params.id)
      .populate({
        path: 'staff',
        select: 'staffId type',
        populate: {
          path: 'user',
          select: 'firstName lastName email'
        }
      })
      .populate('course', 'code name type')
      .populate('schedule.hall', 'name type capacity');

    if (staffAssignment) {
      res.json(staffAssignment);
    } else {
      res.status(404);
      throw new Error('Staff assignment not found');
    }
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Update staff assignment
// @route   PUT /api/staff-assignments/:id
// @access  Private/Admin
const updateStaffAssignment = async (req, res) => {
  try {
    const { 
      staff, 
      course, 
      assignmentType, 
      academicYear, 
      semester, 
      group,
      schedule 
    } = req.body;
    
    const staffAssignment = await StaffAssignment.findById(req.params.id);

    if (!staffAssignment) {
      res.status(404);
      throw new Error('Staff assignment not found');
    }

    // If staff is being changed, check if the new staff profile exists
    if (staff && staff !== staffAssignment.staff.toString()) {
      const staffProfile = await StaffProfile.findById(staff);
      if (!staffProfile) {
        res.status(404);
        throw new Error('Staff profile not found');
      }

      // Check if assignment type is valid for the staff type
      if (
        (assignmentType === 'lecture' && staffProfile.type === 'lab-instructor') ||
        (assignmentType === 'lab' && staffProfile.type === 'lecturer')
      ) {
        res.status(400);
        throw new Error(`This staff member cannot be assigned as a ${assignmentType} instructor`);
      }
    }

    // If course is being changed, check if the new course exists
    if (course && course !== staffAssignment.course.toString()) {
      const courseDoc = await Course.findById(course);
      if (!courseDoc) {
        res.status(404);
        throw new Error('Course not found');
      }

      // Check if assignment type is valid for the course type
      if (
        (assignmentType === 'lecture' && courseDoc.type === 'lab') ||
        (assignmentType === 'lab' && courseDoc.type === 'lecture')
      ) {
        res.status(400);
        throw new Error(`This course does not have ${assignmentType} hours`);
      }
    }

    // If schedule is being changed, validate halls and check for conflicts
    if (schedule) {
      // Validate halls
      for (const item of schedule) {
        const hall = await Hall.findById(item.hall);
        if (!hall) {
          res.status(404);
          throw new Error(`Hall with ID ${item.hall} not found`);
        }

        // Check if hall type matches assignment type
        if (
          (assignmentType === 'lecture' && hall.type === 'lab') ||
          (assignmentType === 'lab' && hall.type === 'lecture')
        ) {
          res.status(400);
          throw new Error(`Hall ${hall.name} is not suitable for ${assignmentType}`);
        }
      }

      // Check for schedule conflicts
      const staffId = staff || staffAssignment.staff;
      const conflicts = await StaffAssignment.checkConflicts(staffId, schedule, req.params.id);
      if (conflicts.length > 0) {
        res.status(400);
        throw new Error('Schedule conflicts detected. Please choose a different time or day.');
      }
    }

    // Update staff assignment
    staffAssignment.staff = staff || staffAssignment.staff;
    staffAssignment.course = course || staffAssignment.course;
    staffAssignment.assignmentType = assignmentType || staffAssignment.assignmentType;
    staffAssignment.academicYear = academicYear !== undefined ? academicYear : staffAssignment.academicYear;
    staffAssignment.semester = semester !== undefined ? semester : staffAssignment.semester;
    staffAssignment.group = group !== undefined ? group : staffAssignment.group;
    
    if (schedule) {
      staffAssignment.schedule = schedule;
    }

    const updatedStaffAssignment = await staffAssignment.save();
    
    // Populate details
    const populatedAssignment = await StaffAssignment.findById(updatedStaffAssignment._id)
      .populate({
        path: 'staff',
        select: 'staffId type',
        populate: {
          path: 'user',
          select: 'firstName lastName email'
        }
      })
      .populate('course', 'code name type')
      .populate('schedule.hall', 'name type capacity');
    
    res.json(populatedAssignment);
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Delete staff assignment
// @route   DELETE /api/staff-assignments/:id
// @access  Private/Admin
const deleteStaffAssignment = async (req, res) => {
  try {
    const staffAssignment = await StaffAssignment.findById(req.params.id);

    if (!staffAssignment) {
      res.status(404);
      throw new Error('Staff assignment not found');
    }

    await StaffAssignment.deleteOne({ _id: req.params.id });
    res.json({ message: 'Staff assignment removed' });
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Get staff assignments by staff ID
// @route   GET /api/staff-assignments/staff/:staffId
// @access  Private/Admin or Staff (own assignments)
const getStaffAssignmentsByStaffId = async (req, res) => {
  try {
    const staffId = req.params.staffId;
    
    // Check if staff profile exists
    const staffProfile = await StaffProfile.findById(staffId);
    if (!staffProfile) {
      res.status(404);
      throw new Error('Staff profile not found');
    }
    
    // Check if the requesting user is the same as the profile user or is an admin
    if (req.user.role !== 'admin' && req.user.id !== staffProfile.user.toString()) {
      res.status(403);
      throw new Error('Not authorized to access these assignments');
    }
    
    const staffAssignments = await StaffAssignment.find({ staff: staffId })
      .populate({
        path: 'staff',
        select: 'staffId type',
        populate: {
          path: 'user',
          select: 'firstName lastName email'
        }
      })
      .populate('course', 'code name type')
      .populate('schedule.hall', 'name type capacity')
      .sort({ createdAt: -1 });
    
    res.json(staffAssignments);
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Get staff assignments by course ID
// @route   GET /api/staff-assignments/course/:courseId
// @access  Private/Admin
const getStaffAssignmentsByCourseId = async (req, res) => {
  try {
    const courseId = req.params.courseId;
    
    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      res.status(404);
      throw new Error('Course not found');
    }
    
    const staffAssignments = await StaffAssignment.find({ course: courseId })
      .populate({
        path: 'staff',
        select: 'staffId type',
        populate: {
          path: 'user',
          select: 'firstName lastName email'
        }
      })
      .populate('course', 'code name type')
      .populate('schedule.hall', 'name type capacity')
      .sort({ createdAt: -1 });
    
    res.json(staffAssignments);
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Check for schedule conflicts
// @route   POST /api/staff-assignments/check-conflicts
// @access  Private/Admin
const checkScheduleConflicts = async (req, res) => {
  try {
    const { staffId, schedule, assignmentId } = req.body;
    
    // Check if staff profile exists
    const staffProfile = await StaffProfile.findById(staffId);
    if (!staffProfile) {
      res.status(404);
      throw new Error('Staff profile not found');
    }
    
    // Check for conflicts
    const conflicts = await StaffAssignment.checkConflicts(staffId, schedule, assignmentId);
    
    res.json({
      hasConflicts: conflicts.length > 0,
      conflicts,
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
  createStaffAssignment,
  getStaffAssignments,
  getStaffAssignmentById,
  updateStaffAssignment,
  deleteStaffAssignment,
  getStaffAssignmentsByStaffId,
  getStaffAssignmentsByCourseId,
  checkScheduleConflicts,
};

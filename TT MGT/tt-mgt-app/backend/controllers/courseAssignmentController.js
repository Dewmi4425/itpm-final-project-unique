const CourseAssignment = require('../models/courseAssignmentModel');
const Staff = require('../models/staffModel');
const Hall = require('../models/hallModel');

// @desc    Create a new course assignment
// @route   POST /api/course-assignments
// @access  Private/Admin
const createCourseAssignment = async (req, res) => {
  try {
    const { 
      staff, 
      courseName, 
      courseCode, 
      assignmentType, 
      academicYear, 
      semester, 
      group,
      schedule 
    } = req.body;

    // Check if staff exists
    const staffDoc = await Staff.findById(staff);
    if (!staffDoc) {
      res.status(404);
      throw new Error('Staff not found');
    }

    // Check if assignment type is valid for the staff type
    if (
      (assignmentType === 'lecture' && staffDoc.type === 'lab-instructor') ||
      (assignmentType === 'lab' && staffDoc.type === 'lecturer')
    ) {
      res.status(400);
      throw new Error(`This staff member cannot be assigned as a ${assignmentType} instructor`);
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
    const conflicts = await CourseAssignment.checkConflicts(staff, schedule);
    if (conflicts.length > 0) {
      res.status(400);
      throw new Error('Schedule conflicts detected. Please choose a different time or day.');
    }

    // Create new course assignment
    const courseAssignment = await CourseAssignment.create({
      staff,
      courseName,
      courseCode,
      assignmentType,
      academicYear,
      semester,
      group,
      schedule
    });

    if (courseAssignment) {
      // Populate details
      const populatedAssignment = await CourseAssignment.findById(courseAssignment._id)
        .populate('staff', 'name staffId email type')
        .populate('schedule.hall', 'name type capacity');
        
      res.status(201).json(populatedAssignment);
    } else {
      res.status(400);
      throw new Error('Invalid course assignment data');
    }
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Get all course assignments
// @route   GET /api/course-assignments
// @access  Private/Admin
const getCourseAssignments = async (req, res) => {
  try {
    const courseAssignments = await CourseAssignment.find({})
      .populate('staff', 'name staffId email type')
      .populate('schedule.hall', 'name type capacity')
      .sort({ createdAt: -1 });
    
    res.json(courseAssignments);
  } catch (error) {
    res.status(500);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Get course assignment by ID
// @route   GET /api/course-assignments/:id
// @access  Private/Admin
const getCourseAssignmentById = async (req, res) => {
  try {
    const courseAssignment = await CourseAssignment.findById(req.params.id)
      .populate('staff', 'name staffId email type')
      .populate('schedule.hall', 'name type capacity');

    if (courseAssignment) {
      res.json(courseAssignment);
    } else {
      res.status(404);
      throw new Error('Course assignment not found');
    }
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Update course assignment
// @route   PUT /api/course-assignments/:id
// @access  Private/Admin
const updateCourseAssignment = async (req, res) => {
  try {
    const { 
      staff, 
      courseName, 
      courseCode, 
      assignmentType, 
      academicYear, 
      semester, 
      group,
      schedule 
    } = req.body;
    
    const courseAssignment = await CourseAssignment.findById(req.params.id);

    if (!courseAssignment) {
      res.status(404);
      throw new Error('Course assignment not found');
    }

    // If staff is being changed, check if the new staff exists
    if (staff && staff !== courseAssignment.staff.toString()) {
      const staffDoc = await Staff.findById(staff);
      if (!staffDoc) {
        res.status(404);
        throw new Error('Staff not found');
      }

      // Check if assignment type is valid for the staff type
      if (
        (assignmentType === 'lecture' && staffDoc.type === 'lab-instructor') ||
        (assignmentType === 'lab' && staffDoc.type === 'lecturer')
      ) {
        res.status(400);
        throw new Error(`This staff member cannot be assigned as a ${assignmentType} instructor`);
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
      const staffId = staff || courseAssignment.staff;
      const conflicts = await CourseAssignment.checkConflicts(staffId, schedule, req.params.id);
      if (conflicts.length > 0) {
        res.status(400);
        throw new Error('Schedule conflicts detected. Please choose a different time or day.');
      }
    }

    // Update course assignment
    courseAssignment.staff = staff || courseAssignment.staff;
    courseAssignment.courseName = courseName || courseAssignment.courseName;
    courseAssignment.courseCode = courseCode || courseAssignment.courseCode;
    courseAssignment.assignmentType = assignmentType || courseAssignment.assignmentType;
    courseAssignment.academicYear = academicYear !== undefined ? academicYear : courseAssignment.academicYear;
    courseAssignment.semester = semester !== undefined ? semester : courseAssignment.semester;
    courseAssignment.group = group !== undefined ? group : courseAssignment.group;
    
    if (schedule) {
      courseAssignment.schedule = schedule;
    }

    const updatedCourseAssignment = await courseAssignment.save();
    
    // Populate details
    const populatedAssignment = await CourseAssignment.findById(updatedCourseAssignment._id)
      .populate('staff', 'name staffId email type')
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

// @desc    Delete course assignment
// @route   DELETE /api/course-assignments/:id
// @access  Private/Admin
const deleteCourseAssignment = async (req, res) => {
  try {
    const courseAssignment = await CourseAssignment.findById(req.params.id);

    if (!courseAssignment) {
      res.status(404);
      throw new Error('Course assignment not found');
    }

    await CourseAssignment.deleteOne({ _id: req.params.id });
    res.json({ message: 'Course assignment removed' });
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Get course assignments by staff ID
// @route   GET /api/course-assignments/staff/:staffId
// @access  Private/Admin
const getCourseAssignmentsByStaffId = async (req, res) => {
  try {
    const staffId = req.params.staffId;
    
    // Check if staff exists
    const staff = await Staff.findById(staffId);
    if (!staff) {
      res.status(404);
      throw new Error('Staff not found');
    }
    
    const courseAssignments = await CourseAssignment.find({ staff: staffId })
      .populate('staff', 'name staffId email type')
      .populate('schedule.hall', 'name type capacity')
      .sort({ createdAt: -1 });
    
    res.json(courseAssignments);
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Check for schedule conflicts
// @route   POST /api/course-assignments/check-conflicts
// @access  Private/Admin
const checkScheduleConflicts = async (req, res) => {
  try {
    const { staffId, schedule, assignmentId } = req.body;
    
    // Check if staff exists
    const staff = await Staff.findById(staffId);
    if (!staff) {
      res.status(404);
      throw new Error('Staff not found');
    }
    
    // Check for conflicts
    const conflicts = await CourseAssignment.checkConflicts(staffId, schedule, assignmentId);
    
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

// @desc    Generate staff schedule
// @route   GET /api/course-assignments/staff/:staffId/schedule
// @access  Private/Admin
const generateStaffSchedule = async (req, res) => {
  try {
    const staffId = req.params.staffId;
    
    // Check if staff exists
    const staff = await Staff.findById(staffId);
    if (!staff) {
      res.status(404);
      throw new Error('Staff not found');
    }
    
    // Get all assignments for this staff
    const assignments = await CourseAssignment.find({ staff: staffId })
      .populate('schedule.hall', 'name type capacity')
      .sort({ 'schedule.day': 1 });
    
    // Organize by day and time
    const schedule = {
      Monday: [],
      Tuesday: [],
      Wednesday: [],
      Thursday: [],
      Friday: [],
      Saturday: [],
      Sunday: [],
    };
    
    assignments.forEach(assignment => {
      assignment.schedule.forEach(slot => {
        schedule[slot.day].push({
          courseCode: assignment.courseCode,
          courseName: assignment.courseName,
          type: assignment.assignmentType,
          startTime: slot.startTime,
          endTime: slot.endTime,
          hall: slot.hall.name,
          group: assignment.group,
        });
      });
    });
    
    // Sort each day's schedule by start time
    Object.keys(schedule).forEach(day => {
      schedule[day].sort((a, b) => {
        const aTime = a.startTime.split(':').map(Number);
        const bTime = b.startTime.split(':').map(Number);
        
        // Compare hours
        if (aTime[0] !== bTime[0]) {
          return aTime[0] - bTime[0];
        }
        
        // If hours are the same, compare minutes
        return aTime[1] - bTime[1];
      });
    });
    
    res.json({
      staff: {
        name: staff.name,
        staffId: staff.staffId,
        email: staff.email,
        type: staff.type,
        specialization: staff.specialization,
      },
      schedule,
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
  createCourseAssignment,
  getCourseAssignments,
  getCourseAssignmentById,
  updateCourseAssignment,
  deleteCourseAssignment,
  getCourseAssignmentsByStaffId,
  checkScheduleConflicts,
  generateStaffSchedule,
};

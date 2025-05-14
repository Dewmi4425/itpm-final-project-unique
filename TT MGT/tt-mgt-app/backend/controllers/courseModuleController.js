const CourseModule = require('../models/courseModuleModel');
const Staff = require('../models/staffModel');
const Student = require('../models/studentModel');

// @desc    Get all course modules
// @route   GET /api/course-modules
// @access  Private/Admin
const getCourseModules = async (req, res) => {
  try {
    const courseModules = await CourseModule.find({})
      .populate('staff', 'name staffId type specialization')
      .populate('labInstructor', 'name staffId type specialization')
      .populate('studentGroups', 'name studentId')
      .populate('spaceRequirements', 'name studentId');

    res.json(courseModules);
  } catch (error) {
    res.status(500);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Get course module by ID
// @route   GET /api/course-modules/:id
// @access  Private/Admin
const getCourseModuleById = async (req, res) => {
  try {
    const courseModule = await CourseModule.findById(req.params.id)
      .populate('staff', 'name staffId type specialization')
      .populate('labInstructor', 'name staffId type specialization')
      .populate('studentGroups', 'name studentId')
      .populate('spaceRequirements', 'name studentId');

    if (!courseModule) {
      res.status(404);
      throw new Error('Course module not found');
    }

    res.json(courseModule);
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Create a course module
// @route   POST /api/course-modules
// @access  Private/Admin
const createCourseModule = async (req, res) => {
  try {
    const {
      code,
      name,
      specialization,
      year,
      semester,
      lecturers,
      labInstructors,
      studentGroups,
      lectureHours,
      labHours,
      requiresLectureHall,
      requiresLab,
    } = req.body;

    console.log('Creating course module with data:', req.body);

    // Check if course code already exists
    const existingCourse = await CourseModule.findOne({ code });
    if (existingCourse) {
      res.status(400);
      throw new Error('Course with this code already exists');
    }

    // Validate lecturers
    if (!lecturers || !Array.isArray(lecturers) || lecturers.length === 0) {
      res.status(400);
      throw new Error('At least one lecturer is required');
    }

    // Validate each lecturer
    for (const lecturerId of lecturers) {
      const lecturer = await Staff.findById(lecturerId);
      if (!lecturer) {
        res.status(400);
        throw new Error('Staff not found');
      }

      if (lecturer.type !== 'lecturer') {
        res.status(400);
        throw new Error('Staff must be a lecturer to be assigned to a course module');
      }
    }

    // Validate lab instructors if lab is required
    if (requiresLab && (!labInstructors || !Array.isArray(labInstructors) || labInstructors.length === 0)) {
      res.status(400);
      throw new Error('At least one lab instructor is required for courses with labs');
    }

    // Validate each lab instructor if provided
    if (labInstructors && Array.isArray(labInstructors) && labInstructors.length > 0) {
      for (const labInstructorId of labInstructors) {
        const labInstructor = await Staff.findById(labInstructorId);
        if (!labInstructor) {
          res.status(400);
          throw new Error('Lab instructor not found');
        }

        if (labInstructor.type !== 'lab-instructor') {
          res.status(400);
          throw new Error('Staff must be a lab instructor to be assigned as a lab instructor');
        }
      }
    }

    // Create course module
    const courseModule = await CourseModule.create({
      code,
      name,
      specialization,
      year,
      semester,
      staff: lecturers[0], // Use the first lecturer as the primary staff for backward compatibility
      labInstructor: labInstructors && labInstructors.length > 0 ? labInstructors[0] : null,
      studentGroups: studentGroups || [],
      durationWeeks: {
        lectures: lectureHours || 3,
        lab: labHours || 2,
      },
      durationHours: {
        lectures: lectureHours || 3,
        lab: labHours || 2,
      },
      type: requiresLab && requiresLectureHall ? 'both' : (requiresLab ? 'lab' : 'lecture'),
    });

    console.log('Created course module:', courseModule);

    // Populate the staff field for the response
    const populatedCourseModule = await CourseModule.findById(courseModule._id)
      .populate('staff', 'name staffId type specialization')
      .populate('labInstructor', 'name staffId type specialization');

    res.status(201).json(populatedCourseModule);
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Update a course module
// @route   PUT /api/course-modules/:id
// @access  Private/Admin
const updateCourseModule = async (req, res) => {
  try {
    const courseModule = await CourseModule.findById(req.params.id);

    if (!courseModule) {
      res.status(404);
      throw new Error('Course module not found');
    }

    const {
      code,
      name,
      specialization,
      year,
      semester,
      staff,
      labInstructor,
      studentGroups,
      durationWeeks,
      spaceRequirements,
    } = req.body;

    // If staff is being updated, validate staff is a lecturer
    if (staff && staff !== courseModule.staff.toString()) {
      const staffMember = await Staff.findById(staff);
      if (!staffMember) {
        res.status(400);
        throw new Error('Staff not found');
      }

      if (staffMember.type !== 'lecturer') {
        res.status(400);
        throw new Error('Staff must be a lecturer to be assigned to a course module');
      }
    }

    // If lab instructor is being updated, validate lab instructor is a lab instructor
    if (labInstructor && (!courseModule.labInstructor || labInstructor !== courseModule.labInstructor.toString())) {
      const labInstructorMember = await Staff.findById(labInstructor);
      if (!labInstructorMember) {
        res.status(400);
        throw new Error('Lab instructor not found');
      }

      if (labInstructorMember.type !== 'lab-instructor') {
        res.status(400);
        throw new Error('Staff must be a lab instructor to be assigned as a lab instructor');
      }
    }

    // If code is being updated, check if it already exists
    if (code && code !== courseModule.code) {
      const existingCourse = await CourseModule.findOne({ code });
      if (existingCourse) {
        res.status(400);
        throw new Error('Course with this code already exists');
      }
    }

    // Update course module
    courseModule.code = code || courseModule.code;
    courseModule.name = name || courseModule.name;
    courseModule.specialization = specialization || courseModule.specialization;
    courseModule.year = year || courseModule.year;
    courseModule.semester = semester || courseModule.semester;
    courseModule.staff = staff || courseModule.staff;
    courseModule.labInstructor = labInstructor === '' ? null : (labInstructor || courseModule.labInstructor);

    if (studentGroups) {
      courseModule.studentGroups = studentGroups;
    }

    if (durationWeeks) {
      courseModule.durationWeeks = {
        lectures: durationWeeks.lectures || courseModule.durationWeeks.lectures,
        lab: durationWeeks.lab || courseModule.durationWeeks.lab,
      };
    }

    courseModule.spaceRequirements = spaceRequirements || courseModule.spaceRequirements;

    const updatedCourseModule = await courseModule.save();

    // Populate the staff field for the response
    const populatedCourseModule = await CourseModule.findById(updatedCourseModule._id)
      .populate('staff', 'name staffId type specialization')
      .populate('labInstructor', 'name staffId type specialization')
      .populate('studentGroups', 'name studentId')
      .populate('spaceRequirements', 'name studentId');

    res.json(populatedCourseModule);
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Delete a course module
// @route   DELETE /api/course-modules/:id
// @access  Private/Admin
const deleteCourseModule = async (req, res) => {
  try {
    const courseModule = await CourseModule.findById(req.params.id);

    if (!courseModule) {
      res.status(404);
      throw new Error('Course module not found');
    }

    await courseModule.deleteOne();

    res.json({ message: 'Course module removed' });
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Get course modules by specialization
// @route   GET /api/course-modules/specialization/:specialization
// @access  Private/Admin
const getCourseModulesBySpecialization = async (req, res) => {
  try {
    const { specialization } = req.params;

    // Validate specialization
    if (!['IT', 'SE', 'DS'].includes(specialization)) {
      res.status(400);
      throw new Error('Invalid specialization. Must be IT, SE, or DS');
    }

    const courseModules = await CourseModule.find({ specialization })
      .populate('staff', 'name staffId type specialization')
      .populate('labInstructor', 'name staffId type specialization')
      .populate('studentGroups', 'name studentId')
      .populate('spaceRequirements', 'name studentId');

    res.json(courseModules);
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Get course modules by year and semester
// @route   GET /api/course-modules/year/:year/semester/:semester
// @access  Private/Admin
const getCourseModulesByYearAndSemester = async (req, res) => {
  try {
    const { year, semester } = req.params;

    // Validate year
    if (![1, 2, 3, 4].includes(Number(year))) {
      res.status(400);
      throw new Error('Invalid year. Must be 1, 2, 3, or 4');
    }

    // Validate semester
    if (![1, 2].includes(Number(semester))) {
      res.status(400);
      throw new Error('Invalid semester. Must be 1 or 2');
    }

    const courseModules = await CourseModule.find({
      year: Number(year),
      semester: Number(semester)
    })
      .populate('staff', 'name staffId type specialization')
      .populate('labInstructor', 'name staffId type specialization')
      .populate('studentGroups', 'name studentId')
      .populate('spaceRequirements', 'name studentId');

    res.json(courseModules);
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

module.exports = {
  getCourseModules,
  getCourseModuleById,
  createCourseModule,
  updateCourseModule,
  deleteCourseModule,
  getCourseModulesBySpecialization,
  getCourseModulesByYearAndSemester,
};

const Course = require('../models/courseModel');

// @desc    Create a new course
// @route   POST /api/courses
// @access  Private/Admin
const createCourse = async (req, res) => {
  try {
    const { 
      code, 
      name, 
      description, 
      credits, 
      semester, 
      academicYear, 
      specialization,
      type,
      lectureHours,
      labHours
    } = req.body;

    // Check if course with the same code already exists
    const courseExists = await Course.findOne({ code });
    if (courseExists) {
      res.status(400);
      throw new Error('Course with this code already exists');
    }

    // Create new course
    const course = await Course.create({
      code,
      name,
      description,
      credits,
      semester,
      academicYear,
      specialization,
      type,
      lectureHours: type === 'lab' ? 0 : (lectureHours || 2),
      labHours: type === 'lecture' ? 0 : (labHours || 2)
    });

    if (course) {
      // Populate specialization details
      const populatedCourse = await Course.findById(course._id)
        .populate('specialization', 'code name');
        
      res.status(201).json(populatedCourse);
    } else {
      res.status(400);
      throw new Error('Invalid course data');
    }
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Get all courses
// @route   GET /api/courses
// @access  Private/Admin
const getCourses = async (req, res) => {
  try {
    const courses = await Course.find({})
      .populate('specialization', 'code name')
      .sort({ code: 1 });
    
    res.json(courses);
  } catch (error) {
    res.status(500);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Get course by ID
// @route   GET /api/courses/:id
// @access  Private/Admin
const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('specialization', 'code name');

    if (course) {
      res.json(course);
    } else {
      res.status(404);
      throw new Error('Course not found');
    }
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Update course
// @route   PUT /api/courses/:id
// @access  Private/Admin
const updateCourse = async (req, res) => {
  try {
    const { 
      code, 
      name, 
      description, 
      credits, 
      semester, 
      academicYear, 
      specialization,
      type,
      lectureHours,
      labHours
    } = req.body;
    
    const course = await Course.findById(req.params.id);

    if (!course) {
      res.status(404);
      throw new Error('Course not found');
    }

    // If code is being changed, check if it's unique
    if (code && code !== course.code) {
      const courseWithCode = await Course.findOne({ code });
      if (courseWithCode) {
        res.status(400);
        throw new Error('Course with this code already exists');
      }
    }

    // Update course
    course.code = code || course.code;
    course.name = name || course.name;
    course.description = description !== undefined ? description : course.description;
    course.credits = credits !== undefined ? credits : course.credits;
    course.semester = semester !== undefined ? semester : course.semester;
    course.academicYear = academicYear !== undefined ? academicYear : course.academicYear;
    course.specialization = specialization || course.specialization;
    
    if (type) {
      course.type = type;
      // Update hours based on type
      if (type === 'lecture') {
        course.labHours = 0;
      } else if (type === 'lab') {
        course.lectureHours = 0;
      }
    }
    
    course.lectureHours = lectureHours !== undefined ? lectureHours : course.lectureHours;
    course.labHours = labHours !== undefined ? labHours : course.labHours;

    const updatedCourse = await course.save();
    
    // Populate specialization details
    const populatedCourse = await Course.findById(updatedCourse._id)
      .populate('specialization', 'code name');
    
    res.json(populatedCourse);
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Delete course
// @route   DELETE /api/courses/:id
// @access  Private/Admin
const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      res.status(404);
      throw new Error('Course not found');
    }

    await Course.deleteOne({ _id: req.params.id });
    res.json({ message: 'Course removed' });
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Get courses by specialization
// @route   GET /api/courses/specialization/:specializationId
// @access  Private/Admin
const getCoursesBySpecialization = async (req, res) => {
  try {
    const specializationId = req.params.specializationId;
    
    const courses = await Course.find({ specialization: specializationId })
      .populate('specialization', 'code name')
      .sort({ code: 1 });
    
    res.json(courses);
  } catch (error) {
    res.status(500);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

module.exports = {
  createCourse,
  getCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
  getCoursesBySpecialization,
};

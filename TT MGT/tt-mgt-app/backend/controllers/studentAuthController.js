const Student = require('../models/studentModel');
const generateToken = require('../utils/generateToken');

// @desc    Authenticate student & get token
// @route   POST /api/student-auth/login
// @access  Public
const authStudent = async (req, res) => {
  try {
    console.log('Student login attempt:', req.body);
    const { email, password } = req.body;

    // Prevent admin credentials from being used to log in as student
    if (email === 'admin@gmail.com' && password === 'admin1234') {
      console.log('Admin credentials used for student login. Access denied.');
      res.status(403);
      throw new Error('Admin credentials can only be used to log in as admin');
    }

    // Check if student exists
    console.log('Looking for student with email:', email);
    const student = await Student.findOne({ email });

    if (!student) {
      console.log('Student not found with email:', email);
      res.status(401);
      throw new Error('Invalid email or password');
    }

    console.log('Student found:', student.name, 'with ID:', student.studentId);

    // For students, we use their studentId as the password
    if (student && password === student.studentId) {
      console.log('Password matches student ID, login successful');
      res.json({
        _id: student._id,
        studentId: student.studentId,
        name: student.name,
        email: student.email,
        specialization: student.specialization,
        academicYear: student.academicYear,
        semester: student.semester,
        groupCode: student.groupCode,
        role: 'student', // Explicitly set role to student
        token: generateToken(student._id),
      });
    } else {
      console.log('Password does not match student ID');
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

// @desc    Get student profile
// @route   GET /api/student-auth/profile
// @access  Private/Student
const getStudentProfile = async (req, res) => {
  try {
    const student = await Student.findById(req.user._id);

    if (student) {
      res.json({
        _id: student._id,
        studentId: student.studentId,
        name: student.name,
        email: student.email,
        specialization: student.specialization,
        academicYear: student.academicYear,
        semester: student.semester,
        groupCode: student.groupCode,
      });
    } else {
      res.status(404);
      throw new Error('Student not found');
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
  authStudent,
  getStudentProfile,
};

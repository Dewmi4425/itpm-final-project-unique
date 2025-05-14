const Student = require('../models/studentModel');

// @desc    Create a new student
// @route   POST /api/students
// @access  Private/Admin
const createStudent = async (req, res) => {
  try {
    const { name, semester, specialization, email, academicYear } = req.body;

    // Check if student with the same email already exists
    const studentExists = await Student.findOne({ email });
    if (studentExists) {
      res.status(400);
      throw new Error('Student with this email already exists');
    }

    // Generate a unique student ID
    const studentId = await Student.generateStudentId(specialization, semester, academicYear);

    // Maximum students per group
    const MAX_STUDENTS_PER_GROUP = 10;

    // Find groups for this specialization, semester, and academic year
    const groups = await Student.aggregate([
      {
        $match: {
          specialization: specialization,
          semester: semester,
          academicYear: academicYear,
          groupCode: { $ne: null }
        }
      },
      {
        $group: {
          _id: '$groupCode',
          studentCount: { $sum: 1 },
          semester: { $first: '$semester' },
          specialization: { $first: '$specialization' },
          academicYear: { $first: '$academicYear' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Find a group with less than MAX_STUDENTS_PER_GROUP students
    let groupCode = null;
    let groupNumber = 1;

    if (groups.length > 0) {
      // Find the highest group number
      const lastGroup = groups[groups.length - 1];
      const match = lastGroup._id.match(/(\d+)$/);
      if (match) {
        groupNumber = parseInt(match[1]);
      }

      // Check if the last group has space
      if (lastGroup.studentCount < MAX_STUDENTS_PER_GROUP) {
        groupCode = lastGroup._id;
      } else {
        // Create a new group with the next number
        groupNumber++;
        groupCode = Student.generateGroupCode(
          academicYear,
          semester,
          specialization,
          groupNumber
        );
      }
    } else {
      // No groups exist yet, create the first one
      groupCode = Student.generateGroupCode(
        academicYear,
        semester,
        specialization,
        groupNumber
      );
    }

    // Create new student with the assigned group code
    const student = await Student.create({
      studentId,
      name,
      semester,
      specialization,
      email,
      academicYear,
      groupCode,
    });

    if (student) {
      res.status(201).json(student);
    } else {
      res.status(400);
      throw new Error('Invalid student data');
    }
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Get all students
// @route   GET /api/students
// @access  Private/Admin
const getStudents = async (req, res) => {
  try {
    const students = await Student.find({}).sort({ name: 1 });
    res.json(students);
  } catch (error) {
    res.status(500);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Get student by ID
// @route   GET /api/students/:id
// @access  Private/Admin
const getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (student) {
      res.json(student);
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

// @desc    Update student
// @route   PUT /api/students/:id
// @access  Private/Admin
const updateStudent = async (req, res) => {
  try {
    const { name, semester, specialization, email, academicYear, groupCode } = req.body;
    const student = await Student.findById(req.params.id);

    if (!student) {
      res.status(404);
      throw new Error('Student not found');
    }

    // If email is being changed, check if it's unique
    if (email && email !== student.email) {
      const studentWithEmail = await Student.findOne({ email });
      if (studentWithEmail) {
        res.status(400);
        throw new Error('Student with this email already exists');
      }
    }

    // Update student
    student.name = name || student.name;
    student.semester = semester !== undefined ? semester : student.semester;
    // Specialization cannot be changed
    student.email = email || student.email;
    student.academicYear = academicYear !== undefined ? academicYear : student.academicYear;
    student.groupCode = groupCode !== undefined ? groupCode : student.groupCode;

    const updatedStudent = await student.save();
    res.json(updatedStudent);
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Delete student
// @route   DELETE /api/students/:id
// @access  Private/Admin
const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      res.status(404);
      throw new Error('Student not found');
    }

    await Student.deleteOne({ _id: req.params.id });
    res.json({ message: 'Student removed' });
  } catch (error) {
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Auto-group students
// @route   POST /api/students/auto-group
// @access  Private/Admin
const autoGroupStudents = async (req, res) => {
  try {
    // Get all students without a group or with a reset flag
    const filter = req.body.resetAllGroups
      ? {}
      : { groupCode: null };

    // Group students by semester and specialization
    const students = await Student.find(filter);

    // Create a map to store students by semester and specialization
    const studentGroups = {};

    // Group students by academic year, semester and specialization
    students.forEach(student => {
      const key = `${student.academicYear}-${student.semester}-${student.specialization}`;
      if (!studentGroups[key]) {
        studentGroups[key] = [];
      }
      studentGroups[key].push(student);
    });

    // Process each group
    const results = {
      totalStudents: students.length,
      groupsCreated: 0,
      studentsAssigned: 0,
      groups: []
    };

    // Maximum students per group - STRICT LIMIT
    const MAX_STUDENTS_PER_GROUP = 10;

    // Process each academic year-semester-specialization group
    for (const [key, studentsInGroup] of Object.entries(studentGroups)) {
      const [academicYear, semester, specialization] = key.split('-');

      // Calculate how many groups we need - ensure we have enough groups
      // Use ceiling division to ensure we have enough groups even if there's a remainder
      let numGroups = Math.ceil(studentsInGroup.length / MAX_STUDENTS_PER_GROUP);

      // Double-check that we have enough groups
      if (numGroups * MAX_STUDENTS_PER_GROUP < studentsInGroup.length) {
        console.warn(`Warning: Not enough groups calculated. Adding one more group.`);
        numGroups += 1;
      }

      // Create groups
      for (let i = 0; i < numGroups; i++) {
        // Get students for this group - STRICTLY enforce the maximum
        const startIdx = i * MAX_STUDENTS_PER_GROUP;
        const endIdx = Math.min(startIdx + MAX_STUDENTS_PER_GROUP, studentsInGroup.length);

        // Double-check that we're not exceeding the maximum
        let adjustedEndIdx = endIdx;
        if (adjustedEndIdx - startIdx > MAX_STUDENTS_PER_GROUP) {
          console.warn(`Warning: Group would exceed maximum size of ${MAX_STUDENTS_PER_GROUP}. Adjusting...`);
          adjustedEndIdx = startIdx + MAX_STUDENTS_PER_GROUP;
        }

        const studentsForThisGroup = studentsInGroup.slice(startIdx, adjustedEndIdx);

        // Generate group code
        const groupNumber = i + 1;
        const groupCode = Student.generateGroupCode(
          parseInt(academicYear),
          semester,
          specialization,
          groupNumber
        );

        // Assign group code to students
        const studentIds = studentsForThisGroup.map(student => student._id);
        await Student.updateMany(
          { _id: { $in: studentIds } },
          { groupCode: groupCode }
        );

        // Add to results
        results.groupsCreated++;
        results.studentsAssigned += studentsForThisGroup.length;
        results.groups.push({
          groupCode,
          semester,
          specialization,
          academicYear: parseInt(academicYear),
          studentCount: studentsForThisGroup.length
        });
      }
    }

    res.json(results);
  } catch (error) {
    res.status(500);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Get students by group
// @route   GET /api/students/group/:groupCode
// @access  Private/Admin
const getStudentsByGroup = async (req, res) => {
  try {
    const { groupCode } = req.params;

    const students = await Student.find({ groupCode }).sort({ name: 1 });

    res.json({
      groupCode,
      studentCount: students.length,
      students
    });
  } catch (error) {
    res.status(500);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

// @desc    Get all groups
// @route   GET /api/students/groups
// @access  Private/Admin
const getAllGroups = async (req, res) => {
  try {
    // Aggregate to get all groups with their student counts
    const groups = await Student.aggregate([
      { $match: { groupCode: { $ne: null } } },
      {
        $group: {
          _id: '$groupCode',
          studentCount: { $sum: 1 },
          semester: { $first: '$semester' },
          specialization: { $first: '$specialization' },
          academicYear: { $first: '$academicYear' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json(groups.map(group => ({
      groupCode: group._id,
      studentCount: group.studentCount,
      semester: group.semester,
      specialization: group.specialization,
      academicYear: group.academicYear
    })));
  } catch (error) {
    res.status(500);
    res.json({
      message: error.message,
      stack: process.env.NODE_ENV === 'production' ? null : error.stack,
    });
  }
};

module.exports = {
  createStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
  autoGroupStudents,
  getStudentsByGroup,
  getAllGroups,
};

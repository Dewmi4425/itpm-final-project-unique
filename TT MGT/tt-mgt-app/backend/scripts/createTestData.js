const mongoose = require('mongoose');
const Staff = require('../models/staffModel');
const Student = require('../models/studentModel');
const User = require('../models/userModel');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Connect to MongoDB
console.log('Connecting to MongoDB...');
console.log('MONGO_URI:', process.env.MONGO_URI);
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.error('MongoDB Connection Error:', err));

const resetStudentGroups = async () => {
  try {
    console.log('Resetting student groups...');
    // Remove all existing students
    await Student.deleteMany({});
    console.log('All students deleted');
    return true;
  } catch (error) {
    console.error('Error resetting student groups:', error);
    return false;
  }
};

const createTestData = async () => {
  try {
    // Reset student groups if requested
    const args = process.argv.slice(2);
    if (args.includes('--reset-students')) {
      await resetStudentGroups();
    }
    // Check if admin user exists
    const adminExists = await User.findOne({ email: 'admin@gmail.com' });
    if (!adminExists) {
      // Create admin user
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('admin1234', salt);

      await User.create({
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@gmail.com',
        password: hashedPassword,
        role: 'admin'
      });
      console.log('Admin user created');
    } else {
      console.log('Admin user already exists');
    }

    // Check if lecturer exists
    const lecturerExists = await Staff.findOne({ type: 'lecturer' });
    if (!lecturerExists) {
      // Create a lecturer
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('staff1234', salt);

      // Create user for lecturer
      const lecturerUser = await User.create({
        firstName: 'John',
        lastName: 'Smith',
        email: 'john.smith@example.com',
        password: hashedPassword,
        role: 'staff'
      });

      // Create lecturer staff
      await Staff.create({
        user: lecturerUser._id,
        name: 'Dr. John Smith',
        email: 'john.smith@example.com',
        staffId: 'SID001',
        type: 'lecturer',
        specialization: 'IT',
        availability: {
          monday: [{ start: '09:00', end: '17:00' }],
          tuesday: [{ start: '09:00', end: '17:00' }],
          wednesday: [{ start: '09:00', end: '17:00' }],
          thursday: [{ start: '09:00', end: '17:00' }],
          friday: [{ start: '09:00', end: '17:00' }]
        }
      });
      console.log('Lecturer created');
    } else {
      console.log('Lecturer already exists');
    }

    // Check if student groups exist
    const studentGroupsExist = await Student.findOne({ groupCode: { $ne: null } });
    if (!studentGroupsExist) {
      // Create some students
      const specializations = ['IT', 'SE', 'DS'];
      const years = [1, 2, 3, 4];
      const semesters = [1, 2];

      // Create 24 students with different combinations (to ensure multiple groups)
      for (let i = 0; i < 24; i++) {
        const specialization = specializations[Math.floor(Math.random() * specializations.length)];
        const year = years[Math.floor(Math.random() * years.length)];
        const semester = semesters[Math.floor(Math.random() * semesters.length)];

        // Generate a simple student ID without using the async method
        const studentId = `${specialization}${semester}${year}${String(i + 1).padStart(3, '0')}`;

        await Student.create({
          name: `Student ${i + 1}`,
          email: `student${i + 1}@example.com`,
          specialization,
          academicYear: year,
          semester,
          studentId
        });
      }
      console.log('Students created');

      // Auto-group students with maximum 4 students per group
      const students = await Student.find({});

      // Group by specialization, year, and semester
      const prelimGroups = {};
      students.forEach(student => {
        const key = `${student.specialization}-${student.academicYear}-${student.semester}`;
        if (!prelimGroups[key]) {
          prelimGroups[key] = [];
        }
        prelimGroups[key].push(student);
      });

      // Split into groups of maximum 4 students
      let groupCounter = 1;
      for (const [key, studentsInPrelimGroup] of Object.entries(prelimGroups)) {
        const [specialization, year, semester] = key.split('-');

        // Split into smaller groups of max 4 students
        for (let i = 0; i < studentsInPrelimGroup.length; i += 4) {
          const groupStudents = studentsInPrelimGroup.slice(i, i + 4);
          const groupCode = `Y${year}S${semester}${specialization}${groupCounter}`;
          groupCounter++;

          // Update students with group code
          for (const student of groupStudents) {
            student.groupCode = groupCode;
            await student.save();
          }

          console.log(`Created group ${groupCode} with ${groupStudents.length} students`);
        }
      }
    } else {
      console.log('Student groups already exist');
    }

    console.log('Test data creation completed');
    process.exit(0);
  } catch (error) {
    console.error('Error creating test data:', error);
    process.exit(1);
  }
};

createTestData();

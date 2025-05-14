const mongoose = require('mongoose');
const CourseModule = require('../models/courseModuleModel');
const Staff = require('../models/staffModel');
const Hall = require('../models/hallModel');
const Student = require('../models/studentModel');

// MongoDB connection string
const MONGO_URI = 'mongodb://localhost:27017/tt-mgt-db';

async function checkDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // Check course modules
    const courseModules = await CourseModule.find();
    console.log(`Found ${courseModules.length} course modules`);
    
    if (courseModules.length > 0) {
      console.log('Sample course module:');
      console.log(JSON.stringify(courseModules[0], null, 2));
    }

    // Check staff
    const staff = await Staff.find();
    console.log(`Found ${staff.length} staff members`);
    
    if (staff.length > 0) {
      console.log('Sample staff member:');
      console.log(JSON.stringify(staff[0], null, 2));
    }

    // Check halls
    const halls = await Hall.find();
    console.log(`Found ${halls.length} halls`);
    
    if (halls.length > 0) {
      console.log('Sample hall:');
      console.log(JSON.stringify(halls[0], null, 2));
    }

    // Check students
    const students = await Student.find();
    console.log(`Found ${students.length} students`);
    
    if (students.length > 0) {
      console.log('Sample student:');
      console.log(JSON.stringify(students[0], null, 2));
    }

    // Check student groups
    const studentGroups = await Student.aggregate([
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
    
    console.log(`Found ${studentGroups.length} student groups`);
    
    if (studentGroups.length > 0) {
      console.log('Sample student group:');
      console.log(JSON.stringify(studentGroups[0], null, 2));
    }

    // Disconnect from MongoDB
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  } catch (error) {
    console.error('Error checking database:', error);
  }
}

// Run the function
checkDatabase();

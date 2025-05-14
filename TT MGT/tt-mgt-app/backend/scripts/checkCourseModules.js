const mongoose = require('mongoose');
const CourseModule = require('../models/courseModuleModel');

// MongoDB connection string
const MONGO_URI = 'mongodb://localhost:27017/tt-mgt-db';

// Function to check course modules
const checkCourseModules = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');
    
    // Get total course module count
    const totalModuleCount = await CourseModule.countDocuments();
    console.log(`Total Course Modules in Database: ${totalModuleCount}`);
    
    // Get modules by specialization
    const itModuleCount = await CourseModule.countDocuments({ specialization: 'IT' });
    const seModuleCount = await CourseModule.countDocuments({ specialization: 'SE' });
    const dsModuleCount = await CourseModule.countDocuments({ specialization: 'DS' });
    
    console.log('\nModules by Specialization:');
    console.log(`IT: ${itModuleCount}`);
    console.log(`SE: ${seModuleCount}`);
    console.log(`DS: ${dsModuleCount}`);
    
    // Get modules by year and semester
    console.log('\nModules by Year and Semester:');
    for (let year = 1; year <= 4; year++) {
      for (let semester = 1; semester <= 2; semester++) {
        const count = await CourseModule.countDocuments({ year, semester });
        console.log(`Year ${year}, Semester ${semester}: ${count}`);
      }
    }
    
    // Get sample modules
    console.log('\nSample Course Modules:');
    const sampleModules = await CourseModule.find()
      .limit(5)
      .select('code name specialization year semester staff labInstructor')
      .populate('staff', 'name staffId type specialization')
      .populate('labInstructor', 'name staffId type specialization');
    
    sampleModules.forEach(module => {
      console.log(`${module.code}: ${module.name} (${module.specialization}, Year ${module.year}, Semester ${module.semester})`);
      console.log(`  Staff: ${module.staff ? `${module.staff.name} (${module.staff.staffId})` : 'None'}`);
      console.log(`  Lab Instructor: ${module.labInstructor ? `${module.labInstructor.name} (${module.labInstructor.staffId})` : 'None'}`);
    });
    
  } catch (error) {
    console.error('Error checking course modules:', error);
  } finally {
    // Close the MongoDB connection
    await mongoose.disconnect();
    console.log('\nDisconnected from MongoDB');
  }
};

// Run the function
checkCourseModules();

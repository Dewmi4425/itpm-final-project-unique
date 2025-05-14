const mongoose = require('mongoose');
const CourseModule = require('../models/courseModuleModel');

// MongoDB connection string
const MONGO_URI = 'mongodb://localhost:27017/tt-mgt-db';

const createCourseModules = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // Create course modules for SE Year 4 Semester 1
    const courseModules = [
      {
        code: 'SE4101',
        name: 'Advanced Software Engineering',
        specialization: 'SE',
        year: 4,
        semester: 1,
        staff: '6818a2b2834945f8161f864d', // Chaminda Silva
        labInstructor: '6818a2b2834945f8161f864a', // Kamala Wijesinghe
        studentGroups: ['Y4S1SE1'],
        durationWeeks: {
          lectures: 3,
          lab: 2
        }
      },
      {
        code: 'SE4102',
        name: 'Software Project Management',
        specialization: 'SE',
        year: 4,
        semester: 1,
        staff: '6818a2b2834945f8161f8653', // Ajith Rajapaksa
        labInstructor: '6818a2b2834945f8161f8650', // Kumari Dissanayake
        studentGroups: ['Y4S1SE1'],
        durationWeeks: {
          lectures: 3,
          lab: 2
        }
      },
      {
        code: 'SE4103',
        name: 'Enterprise Application Development',
        specialization: 'SE',
        year: 4,
        semester: 1,
        staff: '6818a2b2834945f8161f8656', // Shanthi Gunasekara
        labInstructor: '6818a2b2834945f8161f8659', // Ruwan Samaraweera
        studentGroups: ['Y4S1SE1'],
        durationWeeks: {
          lectures: 3,
          lab: 2
        }
      }
    ];

    // Insert the course modules
    await CourseModule.insertMany(courseModules);
    console.log('Successfully created course modules for SE Year 4 Semester 1');
    
    // Verify the course modules were created
    const modules = await CourseModule.find({ specialization: 'SE', year: 4, semester: 1 });
    console.log(`Found ${modules.length} course modules for SE Year 4 Semester 1`);
  } catch (error) {
    console.error('Error creating course modules:', error);
  } finally {
    // Close the MongoDB connection
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

// Run the function
createCourseModules();

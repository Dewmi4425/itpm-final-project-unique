const mongoose = require('mongoose');
const Course = require('./models/courseModuleModel');
const Hall = require('./models/hallModel');
const Staff = require('./models/staffModel');
const Student = require('./models/studentModel');

// Connect to MongoDB
console.log('Connecting to MongoDB...');
const MONGO_URI = 'mongodb://localhost:27017/tt-mgt-db';
console.log('Using MONGO_URI:', MONGO_URI);
mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('MongoDB Connected');
    
    try {
      // Check for courses
      const academicYear = 3;
      const semester = 2;
      const specialization = 'IT';
      
      console.log(`Checking data for Year ${academicYear}, Semester ${semester}, ${specialization}`);
      
      // Check courses
      const courses = await Course.find({
        year: academicYear,
        semester,
        specialization
      }).lean();
      
      console.log(`Found ${courses.length} courses`);
      if (courses.length > 0) {
        console.log('Sample course:', courses[0]);
      }
      
      // Check halls
      const halls = await Hall.find().lean();
      console.log(`Found ${halls.length} halls`);
      if (halls.length > 0) {
        console.log('Sample hall:', halls[0]);
      }
      
      // Check staff
      const staff = await Staff.find({
        specialization
      }).lean();
      
      console.log(`Found ${staff.length} staff members`);
      if (staff.length > 0) {
        console.log('Sample staff:', {
          _id: staff[0]._id,
          name: staff[0].name,
          type: staff[0].type,
          specialization: staff[0].specialization,
          availability: staff[0].availability
        });
      }
      
      // Check student groups
      const groups = await Student.aggregate([
        {
          $match: {
            academicYear,
            semester,
            specialization,
            groupCode: { $ne: null }
          }
        },
        {
          $group: {
            _id: '$groupCode',
            count: { $sum: 1 }
          }
        }
      ]);
      
      console.log(`Found ${groups.length} student groups`);
      if (groups.length > 0) {
        console.log('Sample group:', groups[0]);
      }
      
      // Check if we have enough data
      if (
        courses.length === 0 ||
        halls.length === 0 ||
        staff.length === 0 ||
        groups.length === 0
      ) {
        console.log('Not enough data to generate a schedule');
        
        // Create sample data if needed
        if (courses.length === 0) {
          console.log('Creating sample courses...');
          // Create sample courses
        }
        
        if (halls.length === 0) {
          console.log('Creating sample halls...');
          // Create sample halls
        }
        
        if (staff.length === 0) {
          console.log('Creating sample staff...');
          // Create sample staff
        }
        
        if (groups.length === 0) {
          console.log('Creating sample student groups...');
          // Create sample student groups
        }
      } else {
        console.log('We have enough data to generate a schedule');
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      // Disconnect from MongoDB
      await mongoose.disconnect();
      console.log('MongoDB Disconnected');
    }
  })
  .catch(err => {
    console.error('MongoDB Connection Error:', err);
    process.exit(1);
  });

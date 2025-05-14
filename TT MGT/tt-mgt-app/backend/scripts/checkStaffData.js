const mongoose = require('mongoose');
const Staff = require('../models/staffModel');

// MongoDB connection string
const MONGO_URI = 'mongodb://localhost:27017/tt-mgt-db';

// Function to check staff data
const checkStaffData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('Connected to MongoDB');
    
    // Get total staff count
    const totalStaffCount = await Staff.countDocuments();
    console.log(`Total Staff in Database: ${totalStaffCount}`);
    
    // Get staff by specialization
    const itStaffCount = await Staff.countDocuments({ specialization: 'IT' });
    const seStaffCount = await Staff.countDocuments({ specialization: 'SE' });
    const dsStaffCount = await Staff.countDocuments({ specialization: 'DS' });
    
    console.log('\nStaff by Specialization:');
    console.log(`IT: ${itStaffCount}`);
    console.log(`SE: ${seStaffCount}`);
    console.log(`DS: ${dsStaffCount}`);
    
    // Get staff by role
    const lecturerCount = await Staff.countDocuments({ type: 'lecturer' });
    const labInstructorCount = await Staff.countDocuments({ type: 'lab-instructor' });
    
    console.log('\nStaff by Role:');
    console.log(`Lecturers: ${lecturerCount}`);
    console.log(`Lab Instructors: ${labInstructorCount}`);
    
    // Get sample staff members
    console.log('\nSample Staff Members:');
    const sampleStaff = await Staff.find().limit(5).select('staffId name email type specialization');
    sampleStaff.forEach(staff => {
      console.log(`${staff.staffId}: ${staff.name} (${staff.email}) - ${staff.type} in ${staff.specialization}`);
    });
    
    // Get staff by specialization and role
    console.log('\nStaff by Specialization and Role:');
    
    for (const spec of ['IT', 'SE', 'DS']) {
      const lecturers = await Staff.countDocuments({ specialization: spec, type: 'lecturer' });
      const labInstructors = await Staff.countDocuments({ specialization: spec, type: 'lab-instructor' });
      console.log(`${spec} - Lecturers: ${lecturers}, Lab Instructors: ${labInstructors}`);
    }
    
  } catch (error) {
    console.error('Error checking staff data:', error);
  } finally {
    // Close the MongoDB connection
    await mongoose.disconnect();
    console.log('\nDisconnected from MongoDB');
  }
};

// Run the function
checkStaffData();

const mongoose = require('mongoose');
const CourseModule = require('./models/courseModuleModel');

mongoose.connect('mongodb://localhost:27017/tt-mgt-db')
  .then(() => {
    console.log('MongoDB Connected');
    
    // Create a new course module with a lab instructor
    return CourseModule.create({
      code: 'TEST1000',
      name: 'Direct DB Test Course',
      specialization: 'IT',
      year: 1,
      semester: 1,
      staff: '6816588c9660f48e583d6c47',
      labInstructor: '681679f466008e35b77388c0',
      studentGroups: ['Y1S1IT1'],
      durationWeeks: {
        lectures: 3,
        lab: 2
      }
    });
  })
  .then(doc => {
    console.log('Course Module Created:');
    console.log(JSON.stringify(doc, null, 2));
    return mongoose.disconnect();
  })
  .then(() => {
    console.log('MongoDB Disconnected');
  })
  .catch(err => {
    console.error('Error:', err);
    mongoose.disconnect();
  });

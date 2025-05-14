const mongoose = require('mongoose');
const CourseModule = require('./models/courseModuleModel');

mongoose.connect('mongodb://localhost:27017/tt-mgt-db')
  .then(() => {
    console.log('MongoDB Connected');
    return CourseModule.findById('68189a1bd1031aa98f68640f').lean();
  })
  .then(doc => {
    console.log('Course Module Document:');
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

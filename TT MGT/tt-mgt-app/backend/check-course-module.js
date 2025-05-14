const mongoose = require('mongoose');
const CourseModule = require('./models/courseModuleModel');

mongoose.connect('mongodb://localhost:27017/tt-mgt-app')
  .then(() => {
    console.log('MongoDB Connected');
    return CourseModule.findById('68189774d1031aa98f686371');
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

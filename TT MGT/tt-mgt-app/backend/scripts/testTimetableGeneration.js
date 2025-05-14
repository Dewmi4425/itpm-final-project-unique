const mongoose = require('mongoose');
const timetableService = require('../services/timetableService');

// MongoDB connection string
const MONGO_URI = 'mongodb://localhost:27017/tt-mgt-db';

// Connect to MongoDB
mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('Connected to MongoDB');
    
    try {
      // Generate timetables for Year 1, Semester 1
      console.log('Generating timetables for Year 1, Semester 1...');
      const result = await timetableService.generateTimetables(1, 1);
      
      console.log('Generation result:', result);
    } catch (error) {
      console.error('Error generating timetables:', error);
    } finally {
      // Disconnect from MongoDB
      await mongoose.disconnect();
      console.log('Disconnected from MongoDB');
    }
  })
  .catch(error => {
    console.error('Error connecting to MongoDB:', error);
  });

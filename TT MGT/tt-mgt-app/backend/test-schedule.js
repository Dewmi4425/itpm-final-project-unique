const mongoose = require('mongoose');
const Schedule = require('./models/scheduleModel');

// Connect to MongoDB
console.log('Connecting to MongoDB...');
const MONGO_URI = 'mongodb://localhost:27017/tt-mgt-db';
console.log('Using MONGO_URI:', MONGO_URI);
mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('MongoDB Connected');
    
    try {
      // Create a valid ObjectId for createdBy
      const creatorId = new mongoose.Types.ObjectId();
      console.log('Created ObjectId:', creatorId);
      
      // Create a test schedule
      const testSchedule = new Schedule({
        name: 'Test Schedule',
        academicYear: 3,
        semester: 2,
        specialization: 'IT',
        scheduleItems: [],
        isActive: false,
        createdBy: creatorId
      });
      
      console.log('Test schedule created');
      
      // Save the schedule
      await testSchedule.save();
      console.log('Test schedule saved successfully');
      
      // Find the schedule
      const savedSchedule = await Schedule.findById(testSchedule._id);
      console.log('Found saved schedule:', savedSchedule);
      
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

const mongoose = require('mongoose');
const User = require('./models/userModel');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/tt-mgt-db')
  .then(async () => {
    console.log('MongoDB Connected');
    
    try {
      // Find all users
      const users = await User.find({}).select('-password');
      console.log(`Found ${users.length} users:`);
      console.log(JSON.stringify(users, null, 2));
      
      // Find admin users
      const adminUsers = await User.find({ role: 'admin' }).select('-password');
      console.log(`\nFound ${adminUsers.length} admin users:`);
      console.log(JSON.stringify(adminUsers, null, 2));
      
    } catch (error) {
      console.error('Error:', error.message);
    } finally {
      mongoose.disconnect();
      console.log('MongoDB Disconnected');
    }
  })
  .catch(err => {
    console.error('MongoDB Connection Error:', err);
  });

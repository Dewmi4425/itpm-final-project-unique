const mongoose = require('mongoose');
const User = require('./models/userModel');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/tt-mgt-db')
  .then(async () => {
    console.log('MongoDB Connected');

    try {
      // Find the admin user
      const adminUser = await User.findOne({ role: 'admin' });

      if (!adminUser) {
        console.error('Admin user not found');
        return;
      }

      console.log('Found admin user:', adminUser.email);

      // Generate a token for the admin user
      const token = jwt.sign({ id: adminUser._id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
      });

      console.log('\nAdmin token to use in your tests:');
      console.log(token);

      // Create a test token with admin-id
      const adminTestToken = jwt.sign({ id: 'admin-id' }, process.env.JWT_SECRET, {
        expiresIn: '30d',
      });

      console.log('\nAdmin test token (for testing without a real user):');
      console.log(adminTestToken);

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

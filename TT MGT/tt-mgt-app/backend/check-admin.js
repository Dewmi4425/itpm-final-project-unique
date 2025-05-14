const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/userModel');
require('dotenv').config();

async function checkAndCreateAdmin() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/timetable_db');
    console.log('Connected to MongoDB');

    // Check if admin user exists
    const adminExists = await User.findOne({ email: 'admin@gmail.com' });
    
    if (adminExists) {
      console.log('Admin user already exists:');
      console.log('Email:', adminExists.email);
      console.log('ID:', adminExists._id);
      console.log('Role:', adminExists.role);
      
      // Reset admin password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('admin1234', salt);
      
      adminExists.password = hashedPassword;
      await adminExists.save();
      
      console.log('Admin password has been reset to "admin1234"');
    } else {
      // Create admin user
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('admin1234', salt);

      const newAdmin = await User.create({
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@gmail.com',
        password: hashedPassword,
        role: 'admin'
      });
      
      console.log('New admin user created:');
      console.log('Email:', newAdmin.email);
      console.log('ID:', newAdmin._id);
      console.log('Role:', newAdmin.role);
    }
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

checkAndCreateAdmin();

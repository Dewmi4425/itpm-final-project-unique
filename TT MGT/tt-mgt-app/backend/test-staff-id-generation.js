const mongoose = require('mongoose');
const Staff = require('./models/staffModel');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/tt-mgt-db')
  .then(async () => {
    console.log('MongoDB Connected');
    
    try {
      // Generate a new staff ID
      console.log('Generating new staff ID...');
      const staffId = await Staff.generateStaffId();
      console.log('Generated staff ID:', staffId);
      
      // Create a test staff member with the generated ID
      const testStaff = {
        staffId,
        name: 'Test Staff ID Generation',
        email: `test.${Date.now()}@example.com`, // Use timestamp to ensure unique email
        password: 'password123',
        type: 'lecturer',
        specialization: 'IT',
        availability: {
          monday: [],
          tuesday: [],
          wednesday: [],
          thursday: [],
          friday: []
        }
      };
      
      console.log('Creating test staff member with ID:', staffId);
      const staff = await Staff.create(testStaff);
      console.log('Staff created successfully!');
      console.log('Staff data:', JSON.stringify(staff, null, 2));
      
      // Generate another staff ID to make sure it's different
      console.log('\nGenerating another staff ID...');
      const staffId2 = await Staff.generateStaffId();
      console.log('Generated second staff ID:', staffId2);
      
      if (staffId !== staffId2) {
        console.log('Success! Generated IDs are different.');
      } else {
        console.error('Error: Generated IDs are the same!');
      }
      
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

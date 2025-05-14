const mongoose = require('mongoose');
const Staff = require('./models/staffModel');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/tt-mgt-db')
  .then(async () => {
    console.log('MongoDB Connected');
    
    try {
      // Test staff data with availability
      const staffData = {
        staffId: 'SID999',
        name: 'Test Staff Direct',
        email: 'teststaffdirect@example.com',
        password: 'password123',
        type: 'lecturer',
        specialization: 'IT',
        availability: {
          monday: [
            {
              start: '09:00',
              end: '10:00'
            }
          ],
          tuesday: [
            {
              start: '11:00',
              end: '12:00'
            }
          ],
          wednesday: [
            {
              start: '13:00',
              end: '14:00'
            }
          ],
          thursday: [
            {
              start: '15:00',
              end: '16:00'
            }
          ],
          friday: [
            {
              start: '09:00',
              end: '11:00'
            }
          ]
        }
      };
      
      console.log('Creating staff with data:', JSON.stringify(staffData, null, 2));
      
      // Create staff directly using the model
      const staff = await Staff.create(staffData);
      
      console.log('Staff created successfully!');
      console.log('Staff data:', JSON.stringify(staff, null, 2));
      
      // Verify the creation
      const verifyStaff = await Staff.findById(staff._id);
      console.log('Verified staff data:', JSON.stringify(verifyStaff, null, 2));
      console.log('Availability after creation:', JSON.stringify(verifyStaff.availability, null, 2));
      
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

const mongoose = require('mongoose');
const Staff = require('./models/staffModel');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/tt-mgt-db')
  .then(async () => {
    console.log('MongoDB Connected');
    
    try {
      // Staff ID to update
      const staffId = '68166fb84036eb33b21d587f';
      
      // Find the staff member
      const staff = await Staff.findById(staffId);
      
      if (!staff) {
        console.error('Staff not found with ID:', staffId);
        return;
      }
      
      console.log('Found staff member:', staff.name);
      console.log('Current availability:', JSON.stringify(staff.availability, null, 2));
      
      // Update availability
      staff.availability = {
        days: ['Monday', 'Wednesday', 'Friday'],
        hours: [
          {
            day: 'Monday',
            start: '09:00',
            end: '11:00'
          },
          {
            day: 'Wednesday',
            start: '13:00',
            end: '15:00'
          },
          {
            day: 'Friday',
            start: '10:00',
            end: '12:00'
          }
        ]
      };
      
      console.log('New availability to save:', JSON.stringify(staff.availability, null, 2));
      
      // Save the updated staff
      const updatedStaff = await staff.save();
      
      console.log('Staff updated successfully!');
      console.log('Updated availability:', JSON.stringify(updatedStaff.availability, null, 2));
      
      // Verify the update
      const verifiedStaff = await Staff.findById(staffId);
      console.log('Verified availability after save:', JSON.stringify(verifiedStaff.availability, null, 2));
      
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

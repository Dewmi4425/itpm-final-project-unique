const mongoose = require('mongoose');
const Staff = require('./models/staffModel');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/tt-mgt-db')
  .then(async () => {
    console.log('MongoDB Connected');
    
    try {
      // Staff ID to update - THIS IS THE SPECIFIC STAFF MEMBER YOU WANT TO UPDATE
      const staffId = '6816759b25db4d66a2cd43e6'; // Dr. Priyantha Rajapaksa (SID006)
      
      // Find the staff member
      const staff = await Staff.findById(staffId);
      
      if (!staff) {
        console.error('Staff not found with ID:', staffId);
        return;
      }
      
      console.log('Found staff member:', staff.name);
      console.log('Staff ID:', staff.staffId);
      console.log('Current availability:', JSON.stringify(staff.availability, null, 2));
      
      // DIRECT DATABASE UPDATE - This bypasses any middleware or validation
      console.log('\nPerforming direct database update...');
      
      const result = await Staff.updateOne(
        { _id: staffId },
        {
          $set: {
            'availability.days': ['Monday', 'Wednesday', 'Friday'],
            'availability.hours': [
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
          }
        }
      );
      
      console.log('Update result:', result);
      
      // Verify the update
      const updatedStaff = await Staff.findById(staffId);
      console.log('\nVerified staff after update:');
      console.log('Name:', updatedStaff.name);
      console.log('Staff ID:', updatedStaff.staffId);
      console.log('Updated availability:', JSON.stringify(updatedStaff.availability, null, 2));
      
      // Check if the update was successful
      if (updatedStaff.availability.hours.length > 0) {
        console.log('\nSUCCESS: Availability was updated successfully!');
      } else {
        console.log('\nFAILURE: Availability was not updated!');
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

const mongoose = require('mongoose');
const Staff = require('./models/staffModel');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/tt-mgt-db')
  .then(async () => {
    console.log('MongoDB Connected');
    
    try {
      // Staff ID to update
      const staffId = '681681e011ce4457e8ecc297'; // sample staff (SID008)
      
      // Find the staff member
      const staff = await Staff.findById(staffId);
      
      if (!staff) {
        console.error('Staff not found with ID:', staffId);
        return;
      }
      
      console.log('Found staff member:', staff.name);
      console.log('Staff ID:', staff.staffId);
      console.log('Current availability:', JSON.stringify(staff.availability, null, 2));
      
      // New availability structure
      const newAvailability = {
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
      };
      
      console.log('New availability to save:', JSON.stringify(newAvailability, null, 2));
      
      // Update availability using direct MongoDB update
      const result = await Staff.updateOne(
        { _id: staffId },
        { $set: { availability: newAvailability } }
      );
      
      console.log('Update result:', result);
      
      // Verify the update
      const verifiedStaff = await Staff.findById(staffId);
      console.log('Verified availability after update:', JSON.stringify(verifiedStaff.availability, null, 2));
      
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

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
            end: '11:00'
          }
        ],
        tuesday: [
          {
            start: '13:00',
            end: '15:00'
          }
        ],
        wednesday: [],
        thursday: [
          {
            start: '10:00',
            end: '12:00'
          },
          {
            start: '14:00',
            end: '16:00'
          }
        ],
        friday: []
      };
      
      console.log('New availability to save:', JSON.stringify(newAvailability, null, 2));
      
      // Update availability
      staff.availability = newAvailability;
      
      // Save the updated staff
      const updatedStaff = await staff.save();
      
      console.log('Staff updated successfully!');
      console.log('Updated availability:', JSON.stringify(updatedStaff.availability, null, 2));
      
      // Get formatted availability
      const formattedAvailability = updatedStaff.getFormattedAvailability ? 
        updatedStaff.getFormattedAvailability() : 
        'getFormattedAvailability method not available';
      
      console.log('Formatted availability:', formattedAvailability);
      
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

const mongoose = require('mongoose');
const Staff = require('./models/staffModel');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/tt-mgt-db')
  .then(async () => {
    console.log('MongoDB Connected');
    
    try {
      // Find a specific staff member by email
      const staffEmail = 'teststaffapi@example.com'; // Change this to the email of the staff member you want to update
      const staff = await Staff.findOne({ email: staffEmail });
      
      if (!staff) {
        console.error(`Staff with email ${staffEmail} not found`);
        return;
      }
      
      console.log(`Found staff: ${staff.name} (${staff.staffId})`);
      console.log('Current availability:', JSON.stringify(staff.availability, null, 2));
      
      // Add availability data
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
      
      // Update the staff member
      staff.availability = newAvailability;
      await staff.save();
      
      console.log('Updated availability for staff member');
      console.log('New availability:', JSON.stringify(staff.availability, null, 2));
      
      // Verify the update
      const verifiedStaff = await Staff.findOne({ email: staffEmail });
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

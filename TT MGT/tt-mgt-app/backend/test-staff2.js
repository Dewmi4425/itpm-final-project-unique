const mongoose = require('mongoose');
const Staff = require('./models/staffModel2');
const bcrypt = require('bcryptjs');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/tt-mgt-db')
  .then(async () => {
    console.log('MongoDB Connected');
    
    try {
      // Create a staff member
      const password = await bcrypt.hash('password123', 10);
      
      const staff = new Staff({
        staffId: 'SID101',
        fullName: 'Dr. Priyantha Rajapaksa',
        email: 'priyantha.rajapaksa@example.com',
        password,
        staffType: 'Professor',
        specialization: 'Information Technology (IT)',
        availability: {
          monday: [
            { start: '9:00 AM', end: '11:00 AM' },
            { start: '2:00 PM', end: '4:00 PM' }
          ],
          wednesday: [
            { start: '10:00 AM', end: '12:00 PM' }
          ],
          friday: [
            { start: '1:00 PM', end: '3:00 PM' }
          ]
        }
      });
      
      // Save the staff member
      const savedStaff = await staff.save();
      console.log('Staff created:', savedStaff);
      
      // Get formatted availability
      const formattedAvailability = savedStaff.getFormattedAvailability();
      console.log('Formatted availability:', formattedAvailability);
      
      // Add a time slot
      const updatedStaff = await Staff.addTimeSlot(
        savedStaff._id,
        'tuesday',
        { start: '11:00 AM', end: '1:00 PM' }
      );
      
      console.log('Updated staff with new time slot:', updatedStaff.availability);
      
      // Get all staff
      const allStaff = await Staff.find({});
      console.log(`Found ${allStaff.length} staff members`);
      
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

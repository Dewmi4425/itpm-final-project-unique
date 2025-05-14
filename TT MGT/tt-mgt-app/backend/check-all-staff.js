const mongoose = require('mongoose');
const Staff = require('./models/staffModel');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/tt-mgt-db')
  .then(async () => {
    console.log('MongoDB Connected');
    
    try {
      // Find all staff members
      const allStaff = await Staff.find({});
      
      console.log(`Found ${allStaff.length} staff members:`);
      
      // Check each staff member's availability
      for (const staff of allStaff) {
        console.log('\n-------------------------------------------');
        console.log(`Staff ID: ${staff._id}`);
        console.log(`Name: ${staff.name}`);
        console.log(`Email: ${staff.email}`);
        console.log(`Type: ${staff.type}`);
        console.log(`Specialization: ${staff.specialization}`);
        
        // Check availability
        if (staff.availability && staff.availability.hours && staff.availability.hours.length > 0) {
          console.log('Availability:');
          console.log('  Days:', staff.availability.days);
          console.log('  Hours:');
          staff.availability.hours.forEach((slot, index) => {
            console.log(`    ${index + 1}. ${slot.day}: ${slot.start} - ${slot.end}`);
          });
        } else {
          console.log('Availability: None');
        }
      }
      
    } catch (error) {
      console.error('Error:', error.message);
    } finally {
      mongoose.disconnect();
      console.log('\nMongoDB Disconnected');
    }
  })
  .catch(err => {
    console.error('MongoDB Connection Error:', err);
  });

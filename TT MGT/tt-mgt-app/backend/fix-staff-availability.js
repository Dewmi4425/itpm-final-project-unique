const mongoose = require('mongoose');
const Staff = require('./models/staffModel');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/tt-mgt-db')
  .then(async () => {
    console.log('MongoDB Connected');
    
    try {
      // Find all staff members
      const staffMembers = await Staff.find({});
      console.log(`Found ${staffMembers.length} staff members`);
      
      // Update each staff member's availability
      for (const staff of staffMembers) {
        console.log(`Processing staff: ${staff.name} (${staff.staffId})`);
        
        // Check if availability is in the old format or empty
        const needsUpdate = !staff.availability || 
                           !staff.availability.monday || 
                           !Array.isArray(staff.availability.monday);
        
        if (needsUpdate) {
          console.log(`Staff ${staff.name} needs availability update`);
          
          // Create new availability structure
          const newAvailability = {
            monday: [],
            tuesday: [],
            wednesday: [],
            thursday: [],
            friday: []
          };
          
          // Update the staff member
          staff.availability = newAvailability;
          await staff.save();
          
          console.log(`Updated availability for ${staff.name}`);
        } else {
          console.log(`Staff ${staff.name} already has correct availability structure`);
        }
      }
      
      console.log('All staff members updated successfully!');
      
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

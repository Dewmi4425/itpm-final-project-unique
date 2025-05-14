const mongoose = require('mongoose');
const Staff = require('../models/staffModel');

// MongoDB connection string
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/tt-mgt-db';

// Time slots for staff availability (9 AM to 5 PM)
const timeSlots = [
  { start: '09:00', end: '10:00' },
  { start: '10:00', end: '11:00' },
  { start: '11:00', end: '12:00' },
  { start: '12:00', end: '13:00' },
  { start: '13:00', end: '14:00' },
  { start: '14:00', end: '15:00' },
  { start: '15:00', end: '16:00' },
  { start: '16:00', end: '17:00' }
];

// Days of the week
const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];

// Function to generate random availability for staff
const generateRandomAvailability = () => {
  const availability = {};
  
  days.forEach(day => {
    // Randomly decide how many time slots to include (between 4 and 8)
    const numSlots = Math.floor(Math.random() * 5) + 4;
    
    // Create a copy of timeSlots to shuffle
    const shuffledSlots = [...timeSlots];
    
    // Shuffle the time slots
    for (let i = shuffledSlots.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledSlots[i], shuffledSlots[j]] = [shuffledSlots[j], shuffledSlots[i]];
    }
    
    // Take the first numSlots time slots
    const selectedSlots = shuffledSlots.slice(0, numSlots);
    
    // Sort the selected slots by start time
    selectedSlots.sort((a, b) => {
      return a.start.localeCompare(b.start);
    });
    
    // Assign the selected slots to the day
    availability[day] = selectedSlots;
  });
  
  return availability;
};

// Function to update staff availability
const updateStaffAvailability = async () => {
  try {
    // Connect to MongoDB
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');
    
    // Get all staff
    const allStaff = await Staff.find({});
    console.log(`Found ${allStaff.length} staff members`);
    
    // Update each staff member with random availability
    for (const staff of allStaff) {
      const availability = generateRandomAvailability();
      
      console.log(`Updating availability for ${staff.name} (${staff.staffId})`);
      
      // Update the staff member
      await Staff.findByIdAndUpdate(
        staff._id,
        { availability },
        { new: true }
      );
    }
    
    console.log('Staff availability updated successfully');
    
    // Verify the updates
    const updatedStaff = await Staff.find({});
    for (const staff of updatedStaff) {
      console.log(`${staff.name} (${staff.staffId}) availability:`);
      days.forEach(day => {
        console.log(`  ${day}: ${staff.availability[day].length} slots`);
      });
    }
    
  } catch (error) {
    console.error('Error updating staff availability:', error);
  } finally {
    // Close the MongoDB connection
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

// Run the update function
updateStaffAvailability();

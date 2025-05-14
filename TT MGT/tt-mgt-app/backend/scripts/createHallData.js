const mongoose = require('mongoose');
const Hall = require('../models/hallModel');
require('dotenv').config();

// Connect to MongoDB
console.log('Connecting to MongoDB...');
console.log('MONGO_URI:', process.env.MONGO_URI);
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.error('MongoDB Connection Error:', err));

// Hall data
const hallData = [
  // Lecture Halls
  {
    name: 'A405',
    building: 'main', // Using 'main' for Main Building
    type: 'lecture',
    capacity: 10,
    description: 'Main Building-A Lecture Hall'
  },
  {
    name: 'B303',
    building: 'main', // Using 'main' for Main Building
    type: 'lecture',
    capacity: 10,
    description: 'Main Building-B Lecture Hall'
  },
  {
    name: 'M204',
    building: 'new', // Using 'new' for New Building
    type: 'lecture',
    capacity: 10,
    description: 'New Building-M Lecture Hall'
  },
  {
    name: 'N101',
    building: 'new', // Using 'new' for New Building
    type: 'lecture',
    capacity: 10,
    description: 'New Building-N Lecture Hall'
  },

  // Labs
  {
    name: 'A404',
    building: 'main', // Using 'main' for Main Building
    type: 'lab',
    capacity: 5,
    description: 'Main Building-A Computer Lab'
  },
  {
    name: 'B304', // Changed from B303 to avoid duplicate name
    building: 'main', // Using 'main' for Main Building
    type: 'lab',
    capacity: 5,
    description: 'Main Building-B Computer Lab'
  },
  {
    name: 'M202',
    building: 'new', // Using 'new' for New Building
    type: 'lab',
    capacity: 5,
    description: 'New Building-M Computer Lab'
  },
  {
    name: 'N203',
    building: 'new', // Using 'new' for New Building
    type: 'lab',
    capacity: 5,
    description: 'New Building-N Computer Lab'
  }
];

const createHallData = async () => {
  try {
    console.log('Starting hall data creation...');

    // Check if we should reset existing halls
    const args = process.argv.slice(2);
    if (args.includes('--reset-halls')) {
      console.log('Resetting hall data...');
      await Hall.deleteMany({});
      console.log('All halls deleted');
    }

    // Create halls
    let createdCount = 0;
    for (const hall of hallData) {
      try {
        // Check if hall already exists
        const existingHall = await Hall.findOne({ name: hall.name });
        if (existingHall) {
          console.log(`Hall ${hall.name} already exists`);
          continue;
        }

        // Create hall
        await Hall.create(hall);
        createdCount++;
        console.log(`Created hall: ${hall.name} (${hall.type}, ${hall.building}, capacity: ${hall.capacity})`);
      } catch (error) {
        console.error(`Error creating hall ${hall.name}:`, error.message);
      }
    }

    console.log(`Created ${createdCount} halls`);
    process.exit(0);
  } catch (error) {
    console.error('Error creating hall data:', error);
    process.exit(1);
  }
};

createHallData();

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Hall = require('../models/hallModel');

// Load environment variables
dotenv.config();

// Connect to MongoDB
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/tt-mgt-db');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

// Sample hall data
const halls = [
  // Lecture Halls - Main Building
  {
    name: 'A101',
    type: 'lecture',
    capacity: 10,
    building: 'main',
    description: 'Main Building Lecture Hall A101'
  },
  {
    name: 'A102',
    type: 'lecture',
    capacity: 10,
    building: 'main',
    description: 'Main Building Lecture Hall A102'
  },
  {
    name: 'A201',
    type: 'lecture',
    capacity: 10,
    building: 'main',
    description: 'Main Building Lecture Hall A201'
  },
  {
    name: 'A202',
    type: 'lecture',
    capacity: 10,
    building: 'main',
    description: 'Main Building Lecture Hall A202'
  },
  {
    name: 'B101',
    type: 'lecture',
    capacity: 10,
    building: 'main',
    description: 'Main Building Lecture Hall B101'
  },
  {
    name: 'B102',
    type: 'lecture',
    capacity: 10,
    building: 'main',
    description: 'Main Building Lecture Hall B102'
  },
  {
    name: 'B201',
    type: 'lecture',
    capacity: 10,
    building: 'main',
    description: 'Main Building Lecture Hall B201'
  },
  {
    name: 'B202',
    type: 'lecture',
    capacity: 10,
    building: 'main',
    description: 'Main Building Lecture Hall B202'
  },
  
  // Lecture Halls - New Building
  {
    name: 'M101',
    type: 'lecture',
    capacity: 10,
    building: 'new',
    description: 'New Building Lecture Hall M101'
  },
  {
    name: 'M102',
    type: 'lecture',
    capacity: 10,
    building: 'new',
    description: 'New Building Lecture Hall M102'
  },
  {
    name: 'M201',
    type: 'lecture',
    capacity: 10,
    building: 'new',
    description: 'New Building Lecture Hall M201'
  },
  {
    name: 'M202',
    type: 'lecture',
    capacity: 10,
    building: 'new',
    description: 'New Building Lecture Hall M202'
  },
  {
    name: 'N101',
    type: 'lecture',
    capacity: 10,
    building: 'new',
    description: 'New Building Lecture Hall N101'
  },
  {
    name: 'N102',
    type: 'lecture',
    capacity: 10,
    building: 'new',
    description: 'New Building Lecture Hall N102'
  },
  {
    name: 'N201',
    type: 'lecture',
    capacity: 10,
    building: 'new',
    description: 'New Building Lecture Hall N201'
  },
  {
    name: 'N202',
    type: 'lecture',
    capacity: 10,
    building: 'new',
    description: 'New Building Lecture Hall N202'
  },
  
  // Labs - Main Building
  {
    name: 'A103',
    type: 'lab',
    capacity: 5,
    building: 'main',
    description: 'Main Building Lab A103'
  },
  {
    name: 'A104',
    type: 'lab',
    capacity: 5,
    building: 'main',
    description: 'Main Building Lab A104'
  },
  {
    name: 'A203',
    type: 'lab',
    capacity: 5,
    building: 'main',
    description: 'Main Building Lab A203'
  },
  {
    name: 'A204',
    type: 'lab',
    capacity: 5,
    building: 'main',
    description: 'Main Building Lab A204'
  },
  {
    name: 'B103',
    type: 'lab',
    capacity: 5,
    building: 'main',
    description: 'Main Building Lab B103'
  },
  {
    name: 'B104',
    type: 'lab',
    capacity: 5,
    building: 'main',
    description: 'Main Building Lab B104'
  },
  {
    name: 'B203',
    type: 'lab',
    capacity: 5,
    building: 'main',
    description: 'Main Building Lab B203'
  },
  {
    name: 'B204',
    type: 'lab',
    capacity: 5,
    building: 'main',
    description: 'Main Building Lab B204'
  },
  
  // Labs - New Building
  {
    name: 'M103',
    type: 'lab',
    capacity: 5,
    building: 'new',
    description: 'New Building Lab M103'
  },
  {
    name: 'M104',
    type: 'lab',
    capacity: 5,
    building: 'new',
    description: 'New Building Lab M104'
  },
  {
    name: 'M203',
    type: 'lab',
    capacity: 5,
    building: 'new',
    description: 'New Building Lab M203'
  },
  {
    name: 'M204',
    type: 'lab',
    capacity: 5,
    building: 'new',
    description: 'New Building Lab M204'
  },
  {
    name: 'N103',
    type: 'lab',
    capacity: 5,
    building: 'new',
    description: 'New Building Lab N103'
  },
  {
    name: 'N104',
    type: 'lab',
    capacity: 5,
    building: 'new',
    description: 'New Building Lab N104'
  },
  {
    name: 'N203',
    type: 'lab',
    capacity: 5,
    building: 'new',
    description: 'New Building Lab N203'
  },
  {
    name: 'N204',
    type: 'lab',
    capacity: 5,
    building: 'new',
    description: 'New Building Lab N204'
  }
];

// Main function to add sample halls
const addSampleHalls = async () => {
  try {
    // Connect to database
    const conn = await connectDB();
    
    // Check if halls already exist
    const existingHallCount = await Hall.countDocuments();
    console.log(`Current hall count: ${existingHallCount}`);
    
    if (existingHallCount > 0) {
      const shouldContinue = process.argv.includes('--force');
      if (!shouldContinue) {
        console.log('Hall data already exists. Use --force to add anyway.');
        await mongoose.disconnect();
        return;
      }
      console.log('Force flag detected. Adding hall data anyway.');
    }
    
    // Insert hall data
    const result = await Hall.insertMany(halls);
    console.log(`${result.length} halls added successfully.`);
    
    // Disconnect from database
    await mongoose.disconnect();
    console.log('Database connection closed.');
  } catch (error) {
    console.error(`Error adding sample halls: ${error.message}`);
    process.exit(1);
  }
};

// Run the function
addSampleHalls();

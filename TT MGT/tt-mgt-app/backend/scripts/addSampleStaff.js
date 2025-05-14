const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const Staff = require('../models/staffModel');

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

// Helper function to hash password
const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
};

// Standard availability for all staff
const standardAvailability = {
  monday: [
    { start: '09:00', end: '12:00' },
    { start: '13:00', end: '17:00' }
  ],
  tuesday: [
    { start: '09:00', end: '12:00' },
    { start: '13:00', end: '17:00' }
  ],
  wednesday: [
    { start: '09:00', end: '12:00' },
    { start: '13:00', end: '17:00' }
  ],
  thursday: [
    { start: '09:00', end: '12:00' },
    { start: '13:00', end: '17:00' }
  ],
  friday: [
    { start: '09:00', end: '12:00' },
    { start: '13:00', end: '17:00' }
  ]
};

// Create staff data
const createStaffData = async () => {
  // IT Lecturers
  const itLecturers = [
    {
      staffId: 'SID001',
      name: 'Dr. Anil Perera',
      email: 'anil.perera@example.com',
      password: await hashPassword('password123'),
      type: 'lecturer',
      specialization: 'IT',
      availability: standardAvailability
    },
    {
      staffId: 'SID002',
      name: 'Prof. Nimali Fernando',
      email: 'nimali.fernando@example.com',
      password: await hashPassword('password123'),
      type: 'lecturer',
      specialization: 'IT',
      availability: standardAvailability
    },
    {
      staffId: 'SID003',
      name: 'Dr. Saman Kumara',
      email: 'saman.kumara@example.com',
      password: await hashPassword('password123'),
      type: 'lecturer',
      specialization: 'IT',
      availability: standardAvailability
    },
    {
      staffId: 'SID004',
      name: 'Dr. Priyanka Silva',
      email: 'priyanka.silva@example.com',
      password: await hashPassword('password123'),
      type: 'lecturer',
      specialization: 'IT',
      availability: standardAvailability
    }
  ];

  // SE Lecturers
  const seLecturers = [
    {
      staffId: 'SID005',
      name: 'Prof. Rohan Jayawardena',
      email: 'rohan.jayawardena@example.com',
      password: await hashPassword('password123'),
      type: 'lecturer',
      specialization: 'SE',
      availability: standardAvailability
    },
    {
      staffId: 'SID006',
      name: 'Dr. Chamari Weerasinghe',
      email: 'chamari.weerasinghe@example.com',
      password: await hashPassword('password123'),
      type: 'lecturer',
      specialization: 'SE',
      availability: standardAvailability
    },
    {
      staffId: 'SID007',
      name: 'Dr. Nuwan Bandara',
      email: 'nuwan.bandara@example.com',
      password: await hashPassword('password123'),
      type: 'lecturer',
      specialization: 'SE',
      availability: standardAvailability
    },
    {
      staffId: 'SID008',
      name: 'Prof. Dilini Rathnayake',
      email: 'dilini.rathnayake@example.com',
      password: await hashPassword('password123'),
      type: 'lecturer',
      specialization: 'SE',
      availability: standardAvailability
    }
  ];

  // DS Lecturers
  const dsLecturers = [
    {
      staffId: 'SID009',
      name: 'Dr. Lasith Gunawardena',
      email: 'lasith.gunawardena@example.com',
      password: await hashPassword('password123'),
      type: 'lecturer',
      specialization: 'DS',
      availability: standardAvailability
    },
    {
      staffId: 'SID010',
      name: 'Prof. Malini Samarasinghe',
      email: 'malini.samarasinghe@example.com',
      password: await hashPassword('password123'),
      type: 'lecturer',
      specialization: 'DS',
      availability: standardAvailability
    },
    {
      staffId: 'SID011',
      name: 'Dr. Tharaka Ranatunga',
      email: 'tharaka.ranatunga@example.com',
      password: await hashPassword('password123'),
      type: 'lecturer',
      specialization: 'DS',
      availability: standardAvailability
    },
    {
      staffId: 'SID012',
      name: 'Prof. Ishara Dissanayake',
      email: 'ishara.dissanayake@example.com',
      password: await hashPassword('password123'),
      type: 'lecturer',
      specialization: 'DS',
      availability: standardAvailability
    }
  ];

  // IT Lab Instructors
  const itLabInstructors = [
    {
      staffId: 'SID013',
      name: 'Mr. Dinesh Rajapaksa',
      email: 'dinesh.rajapaksa@example.com',
      password: await hashPassword('password123'),
      type: 'lab-instructor',
      specialization: 'IT',
      availability: standardAvailability
    },
    {
      staffId: 'SID014',
      name: 'Ms. Thilini Perera',
      email: 'thilini.perera@example.com',
      password: await hashPassword('password123'),
      type: 'lab-instructor',
      specialization: 'IT',
      availability: standardAvailability
    },
    {
      staffId: 'SID015',
      name: 'Mr. Kasun Wijesinghe',
      email: 'kasun.wijesinghe@example.com',
      password: await hashPassword('password123'),
      type: 'lab-instructor',
      specialization: 'IT',
      availability: standardAvailability
    },
    {
      staffId: 'SID016',
      name: 'Ms. Anusha Jayasuriya',
      email: 'anusha.jayasuriya@example.com',
      password: await hashPassword('password123'),
      type: 'lab-instructor',
      specialization: 'IT',
      availability: standardAvailability
    }
  ];

  // SE Lab Instructors
  const seLabInstructors = [
    {
      staffId: 'SID017',
      name: 'Mr. Ruwan Fonseka',
      email: 'ruwan.fonseka@example.com',
      password: await hashPassword('password123'),
      type: 'lab-instructor',
      specialization: 'SE',
      availability: standardAvailability
    },
    {
      staffId: 'SID018',
      name: 'Ms. Nadeeka Gunasekara',
      email: 'nadeeka.gunasekara@example.com',
      password: await hashPassword('password123'),
      type: 'lab-instructor',
      specialization: 'SE',
      availability: standardAvailability
    },
    {
      staffId: 'SID019',
      name: 'Mr. Chathura Senanayake',
      email: 'chathura.senanayake@example.com',
      password: await hashPassword('password123'),
      type: 'lab-instructor',
      specialization: 'SE',
      availability: standardAvailability
    },
    {
      staffId: 'SID020',
      name: 'Ms. Dilrukshi Wickramasinghe',
      email: 'dilrukshi.wickramasinghe@example.com',
      password: await hashPassword('password123'),
      type: 'lab-instructor',
      specialization: 'SE',
      availability: standardAvailability
    }
  ];

  // DS Lab Instructors
  const dsLabInstructors = [
    {
      staffId: 'SID021',
      name: 'Mr. Prasad Jayawardena',
      email: 'prasad.jayawardena@example.com',
      password: await hashPassword('password123'),
      type: 'lab-instructor',
      specialization: 'DS',
      availability: standardAvailability
    },
    {
      staffId: 'SID022',
      name: 'Ms. Kumudini Perera',
      email: 'kumudini.perera@example.com',
      password: await hashPassword('password123'),
      type: 'lab-instructor',
      specialization: 'DS',
      availability: standardAvailability
    },
    {
      staffId: 'SID023',
      name: 'Mr. Asanka Ratnayake',
      email: 'asanka.ratnayake@example.com',
      password: await hashPassword('password123'),
      type: 'lab-instructor',
      specialization: 'DS',
      availability: standardAvailability
    },
    {
      staffId: 'SID024',
      name: 'Ms. Chathurika Seneviratne',
      email: 'chathurika.seneviratne@example.com',
      password: await hashPassword('password123'),
      type: 'lab-instructor',
      specialization: 'DS',
      availability: standardAvailability
    }
  ];

  // Combine all staff
  return [
    ...itLecturers,
    ...seLecturers,
    ...dsLecturers,
    ...itLabInstructors,
    ...seLabInstructors,
    ...dsLabInstructors
  ];
};

// Main function to add sample staff
const addSampleStaff = async () => {
  try {
    // Connect to database
    const conn = await connectDB();
    
    // Check if staff already exists
    const existingStaffCount = await Staff.countDocuments();
    console.log(`Current staff count: ${existingStaffCount}`);
    
    if (existingStaffCount > 0) {
      const shouldContinue = process.argv.includes('--force');
      if (!shouldContinue) {
        console.log('Staff data already exists. Use --force to add anyway.');
        await mongoose.disconnect();
        return;
      }
      console.log('Force flag detected. Adding staff data anyway.');
    }
    
    // Create staff data
    const staffData = await createStaffData();
    
    // Insert staff data
    const result = await Staff.insertMany(staffData);
    console.log(`${result.length} staff members added successfully.`);
    
    // Disconnect from database
    await mongoose.disconnect();
    console.log('Database connection closed.');
  } catch (error) {
    console.error(`Error adding sample staff: ${error.message}`);
    process.exit(1);
  }
};

// Run the function
addSampleStaff();

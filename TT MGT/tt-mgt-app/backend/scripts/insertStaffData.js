const mongoose = require('mongoose');
const Staff = require('../models/staffModel');
const bcrypt = require('bcryptjs');

// MongoDB connection string
const MONGO_URI = 'mongodb://localhost:27017/tt-mgt-db';

// Sri Lankan first names
const sriLankanFirstNames = [
  'Nimal', 'Kamala', 'Sunil', 'Priyanka', 'Chaminda', 'Dilini', 'Asanka', 'Kumari',
  'Rohan', 'Malini', 'Ajith', 'Deepika', 'Lasith', 'Shanthi', 'Dinesh', 'Amali',
  'Ruwan', 'Nilmini', 'Prasad', 'Anusha', 'Thilak', 'Samanthi', 'Chandana', 'Ishara',
  'Mahesh', 'Chathurika', 'Nuwan', 'Dilrukshi', 'Kasun', 'Tharaka', 'Saman', 'Hiruni',
  'Lakmal', 'Madhavi', 'Charith', 'Nadeeka', 'Gayan', 'Chamari', 'Buddhika', 'Sachini'
];

// Sri Lankan last names
const sriLankanLastNames = [
  'Perera', 'Wijesinghe', 'Fernando', 'Gunawardena', 'Silva', 'Bandara', 'Jayawardena', 'Dissanayake',
  'Ranasinghe', 'Karunaratne', 'Rajapaksa', 'Seneviratne', 'Weerasinghe', 'Gunasekara', 'Mendis', 'Fonseka',
  'Samaraweera', 'Wickramasinghe', 'Ratnayake', 'Amarasinghe', 'Nanayakkara', 'Liyanage', 'Jayasuriya', 'Pathirana',
  'Herath', 'Kumarasinghe', 'Weerakoon', 'Senanayake', 'Alwis', 'Peiris', 'Abeysekara', 'Samarakoon',
  'Ekanayake', 'Wickremasinghe', 'Vithanage', 'Jayatilleke', 'Cooray', 'Dharmawardena', 'Rajakaruna', 'Thilakaratne'
];

// Function to generate a random staff member
const generateStaffMember = (index) => {
  // Distribute specializations evenly
  const specializations = ['IT', 'SE', 'DS'];
  const specialization = specializations[index % 3];

  // Randomly assign role (lecturer or lab-instructor)
  const roles = ['lecturer', 'lab-instructor'];
  const role = roles[Math.floor(Math.random() * roles.length)];

  // Generate name
  const firstName = sriLankanFirstNames[index];
  const lastName = sriLankanLastNames[index];
  const fullName = `${firstName} ${lastName}`;

  // Generate email
  const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@university.lk`;

  // Generate staff ID manually (SID001, SID002, etc.)
  const staffId = `SID${String(index + 1).padStart(3, '0')}`;

  // Create empty availability structure
  const availability = {
    monday: [],
    tuesday: [],
    wednesday: [],
    thursday: [],
    friday: []
  };

  // Return the staff member object
  return {
    staffId,
    name: fullName,
    email,
    password: email, // Password is the same as email
    type: role,
    specialization,
    availability
  };
};

// Function to insert staff members
const insertStaffMembers = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Connected to MongoDB');

    // Check if there are already staff members in the database
    const existingStaffCount = await Staff.countDocuments();
    console.log(`Found ${existingStaffCount} existing staff members`);

    // Generate and insert 40 staff members
    const staffMembers = [];

    for (let i = 0; i < 40; i++) {
      try {
        const staffMember = generateStaffMember(i);

        // Hash the password manually (since we're using insertMany)
        const salt = await bcrypt.genSalt(10);
        staffMember.password = await bcrypt.hash(staffMember.password, salt);

        staffMembers.push(staffMember);
        console.log(`Generated staff member: ${staffMember.name} (${staffMember.staffId})`);
      } catch (error) {
        console.error(`Error generating staff member ${i}:`, error);
      }
    }

    // Check for existing staff with the same emails
    const existingEmails = await Staff.find({
      email: { $in: staffMembers.map(staff => staff.email) }
    }).select('email');

    const existingEmailSet = new Set(existingEmails.map(staff => staff.email));

    // Filter out staff members with existing emails
    const newStaffMembers = staffMembers.filter(staff => !existingEmailSet.has(staff.email));

    if (newStaffMembers.length === 0) {
      console.log('All staff members already exist in the database. No new staff members to insert.');
      return;
    }

    console.log(`Inserting ${newStaffMembers.length} new staff members...`);

    // Insert all staff members
    const result = await Staff.insertMany(newStaffMembers, { ordered: false });
    console.log(`Successfully inserted ${result.length} staff members`);

    // Display summary of inserted staff
    console.log('\nStaff Summary:');
    console.log('==============');
    console.log(`Newly Inserted Staff: ${result.length}`);

    // Count by specialization for newly inserted staff
    const itStaff = result.filter(staff => staff.specialization === 'IT').length;
    const seStaff = result.filter(staff => staff.specialization === 'SE').length;
    const dsStaff = result.filter(staff => staff.specialization === 'DS').length;

    console.log(`IT Specialization: ${itStaff}`);
    console.log(`SE Specialization: ${seStaff}`);
    console.log(`DS Specialization: ${dsStaff}`);

    // Count by role for newly inserted staff
    const lecturers = result.filter(staff => staff.type === 'lecturer').length;
    const labInstructors = result.filter(staff => staff.type === 'lab-instructor').length;

    console.log(`Lecturers: ${lecturers}`);
    console.log(`Lab Instructors: ${labInstructors}`);

    // Get total staff count after insertion
    const totalStaffCount = await Staff.countDocuments();
    console.log(`\nTotal Staff in Database: ${totalStaffCount}`);

  } catch (error) {
    console.error('Error inserting staff members:', error);
  } finally {
    // Close the MongoDB connection
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

// Run the function
insertStaffMembers();

const mongoose = require('mongoose');
const Student = require('../models/studentModel');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Connect to MongoDB
console.log('Connecting to MongoDB...');
console.log('MONGO_URI:', process.env.MONGO_URI);
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => {
    console.error('MongoDB Connection Error:', err);
    process.exit(1);
  });

// Sri Lankan student names
const firstNames = [
  'Nimal', 'Kamal', 'Sunil', 'Amal', 'Dinesh', 'Suresh', 'Chamara', 'Nuwan', 'Prasanna', 'Lasitha',
  'Tharindu', 'Kasun', 'Dilshan', 'Sanjaya', 'Ruwan', 'Saman', 'Upul', 'Janaka', 'Chathura', 'Dilanka',
  'Nadeesha', 'Prabath', 'Roshan', 'Asela', 'Charith', 'Sachith', 'Lahiru', 'Dhanushka', 'Isuru', 'Thilina',
  'Kavindu', 'Pasindu', 'Harsha', 'Sahan', 'Dinuka', 'Madushan', 'Randika', 'Sandun', 'Pawan', 'Sameera',
  'Nishadi', 'Thilini', 'Dilhani', 'Chamari', 'Nadeeka', 'Shashikala', 'Kumari', 'Anusha', 'Shanika', 'Prabha',
  'Sachini', 'Chathurika', 'Nayana', 'Shamali', 'Dilrukshi', 'Iresha', 'Madushani', 'Sandamali', 'Piumi', 'Manori',
  'Hiruni', 'Pabodha', 'Tharushi', 'Sajani', 'Nimasha', 'Dilini', 'Shiromi', 'Kaushali', 'Chandima', 'Nishadi',
  'Imesha', 'Dilmi', 'Oshadi', 'Ruwani', 'Shalini', 'Nirosha', 'Nilushi', 'Pabasara', 'Sasmini', 'Tharaka',
  'Dhananjani', 'Hansika', 'Kavindi', 'Piyumi', 'Rashmi', 'Sachithra', 'Tharindi', 'Upeksha', 'Yasodha', 'Dilhara'
];

const lastNames = [
  'Perera', 'Fernando', 'Silva', 'Ratnayake', 'Wickramasinghe', 'Bandara', 'Jayawardena', 'Dissanayake', 'Gunawardena', 'Weerasinghe',
  'Rajapaksa', 'Wickremesinghe', 'Abeywickrama', 'Alwis', 'Amarasinghe', 'Ariyaratne', 'Athukorala', 'Balasuriya', 'Bambaradeniya', 'Dahanayake',
  'Dharmasena', 'Ekanayake', 'Fonseka', 'Galappaththi', 'Gamage', 'Goonetilleke', 'Gunathilaka', 'Herath', 'Jayakody', 'Jayasinghe',
  'Jayatilaka', 'Kariyawasam', 'Kodituwakku', 'Kulathunga', 'Kumarasinghe', 'Liyanage', 'Liyanarachchi', 'Madurasinghe', 'Mahindapala', 'Mendis',
  'Nanayakkara', 'Navaratne', 'Palihawadana', 'Peiris', 'Premaratne', 'Ranatunga', 'Rathnayake', 'Samarasinghe', 'Samarakoon', 'Senanayake',
  'Seneviratne', 'Siriwardena', 'Somaratne', 'Tennakoon', 'Thenuwara', 'Warnakulasuriya', 'Weerasekara', 'Weerathunga', 'Wickramaratne', 'Wijayasinghe',
  'Wijeratne', 'Wijesekara', 'Wijesinghe', 'Wijethunga', 'Withanage', 'Zoysa', 'Abeysundara', 'Adhikari', 'Amunugama', 'Bogollagama',
  'Dabare', 'Dharmadasa', 'Edirisinghe', 'Gopallawa', 'Hettiarachchi', 'Illangakoon', 'Jayasundera', 'Karunaratne', 'Kobbekaduwa', 'Lokuge',
  'Mallawarachchi', 'Manatunga', 'Nissanka', 'Panabokke', 'Pannipitiya', 'Rajakaruna', 'Rambukwella', 'Ratwatte', 'Sumanasekara', 'Tilakaratne'
];

// Helper function to get a random item from an array
const getRandomItem = (array) => array[Math.floor(Math.random() * array.length)];

// Helper function to generate a random email
const generateEmail = (firstName, lastName) => {
  const domain = getRandomItem(['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com']);
  return `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${domain}`;
};

// Create sample students
const createSampleStudents = async (resetStudents = false) => {
  try {
    // Clear existing students if reset flag is true
    if (resetStudents) {
      console.log('Deleting existing students...');
      await Student.deleteMany({});
    }

    // Create students for each specialization, year, and semester
    const specializations = ['IT', 'SE', 'DS'];
    const years = [1, 2, 3, 4];
    const semesters = [1, 2];

    let createdCount = 0;
    const studentsToCreate = [];

    // Create 5-10 students for each combination
    for (const specialization of specializations) {
      for (const year of years) {
        for (const semester of semesters) {
          // Generate 5-10 students for this combination
          const numStudents = Math.floor(Math.random() * 6) + 5; // 5-10 students

          for (let i = 0; i < numStudents; i++) {
            const firstName = getRandomItem(firstNames);
            const lastName = getRandomItem(lastNames);
            const name = `${firstName} ${lastName}`;
            const email = generateEmail(firstName, lastName);

            // Create student object
            studentsToCreate.push({
              name,
              email,
              semester,
              specialization,
              academicYear: year
            });
          }
        }
      }
    }

    // Bulk insert students
    console.log(`Creating ${studentsToCreate.length} students...`);

    // Insert students in batches to avoid overwhelming the database
    const BATCH_SIZE = 20;
    for (let i = 0; i < studentsToCreate.length; i += BATCH_SIZE) {
      const batch = studentsToCreate.slice(i, i + BATCH_SIZE);
      for (const studentData of batch) {
        // Generate a unique student ID
        const studentId = await Student.generateStudentId(
          studentData.specialization,
          studentData.semester,
          studentData.academicYear
        );

        // Create the student
        await Student.create({
          ...studentData,
          studentId
        });

        createdCount++;
        if (createdCount % 10 === 0) {
          console.log(`Created ${createdCount} students so far...`);
        }
      }
    }

    console.log(`Successfully created ${createdCount} students!`);

    // Disconnect from MongoDB
    mongoose.disconnect();
    console.log('MongoDB Disconnected');

  } catch (error) {
    console.error('Error creating sample students:', error);
    mongoose.disconnect();
    process.exit(1);
  }
};

// Check command line arguments for reset flag
const resetStudents = process.argv.includes('--reset-students');

// Run the function
createSampleStudents(resetStudents);

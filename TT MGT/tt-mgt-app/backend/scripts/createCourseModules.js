const mongoose = require('mongoose');
const CourseModule = require('../models/courseModuleModel');
const Staff = require('../models/staffModel');
require('dotenv').config();

// Connect to MongoDB
console.log('Connecting to MongoDB...');
console.log('MONGO_URI:', process.env.MONGO_URI);
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.error('MongoDB Connection Error:', err));

// Course modules data
const courseModulesData = [
  // Year 1 Semester 1 (Y1S1) - IT
  {
    code: 'IT1010',
    name: 'Fundamentals of IT',
    specialization: 'IT',
    year: 1,
    semester: 1,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'IT1020',
    name: 'Programming Basics',
    specialization: 'IT',
    year: 1,
    semester: 1,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'IT1030',
    name: 'Computer Hardware Essentials',
    specialization: 'IT',
    year: 1,
    semester: 1,
    durationWeeks: { lectures: 3, lab: 2 }
  },

  // Year 1 Semester 1 (Y1S1) - SE
  {
    code: 'SE1010',
    name: 'Introduction to SE',
    specialization: 'SE',
    year: 1,
    semester: 1,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'SE1020',
    name: 'Algorithm Design',
    specialization: 'SE',
    year: 1,
    semester: 1,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'SE1030',
    name: 'Version Control Systems',
    specialization: 'SE',
    year: 1,
    semester: 1,
    durationWeeks: { lectures: 3, lab: 2 }
  },

  // Year 1 Semester 1 (Y1S1) - DS
  {
    code: 'DS1010',
    name: 'Data Literacy',
    specialization: 'DS',
    year: 1,
    semester: 1,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'DS1020',
    name: 'Statistics for DS',
    specialization: 'DS',
    year: 1,
    semester: 1,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'DS1030',
    name: 'Python for Data Analysis',
    specialization: 'DS',
    year: 1,
    semester: 1,
    durationWeeks: { lectures: 3, lab: 2 }
  },

  // Year 1 Semester 2 (Y1S2) - IT
  {
    code: 'IT1110',
    name: 'Networking Fundamentals',
    specialization: 'IT',
    year: 1,
    semester: 2,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'IT1120',
    name: 'Database Concepts',
    specialization: 'IT',
    year: 1,
    semester: 2,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'IT1130',
    name: 'Web Technologies',
    specialization: 'IT',
    year: 1,
    semester: 2,
    durationWeeks: { lectures: 3, lab: 2 }
  },

  // Year 1 Semester 2 (Y1S2) - SE
  {
    code: 'SE1110',
    name: 'Object-Oriented Programming',
    specialization: 'SE',
    year: 1,
    semester: 2,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'SE1120',
    name: 'Software Requirements',
    specialization: 'SE',
    year: 1,
    semester: 2,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'SE1130',
    name: 'UI/UX Principles',
    specialization: 'SE',
    year: 1,
    semester: 2,
    durationWeeks: { lectures: 3, lab: 2 }
  },

  // Year 1 Semester 2 (Y1S2) - DS
  {
    code: 'DS1110',
    name: 'Data Visualization',
    specialization: 'DS',
    year: 1,
    semester: 2,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'DS1120',
    name: 'SQL for Data Science',
    specialization: 'DS',
    year: 1,
    semester: 2,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'DS1130',
    name: 'Exploratory Data Analysis',
    specialization: 'DS',
    year: 1,
    semester: 2,
    durationWeeks: { lectures: 3, lab: 2 }
  },

  // Year 2 Semester 1 (Y2S1) - IT
  {
    code: 'IT2010',
    name: 'System Administration',
    specialization: 'IT',
    year: 2,
    semester: 1,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'IT2020',
    name: 'Cybersecurity Basics',
    specialization: 'IT',
    year: 2,
    semester: 1,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'IT2030',
    name: 'Cloud Computing',
    specialization: 'IT',
    year: 2,
    semester: 1,
    durationWeeks: { lectures: 3, lab: 2 }
  },

  // Year 2 Semester 1 (Y2S1) - SE
  {
    code: 'SE2010',
    name: 'Software Design Patterns',
    specialization: 'SE',
    year: 2,
    semester: 1,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'SE2020',
    name: 'Agile Methodologies',
    specialization: 'SE',
    year: 2,
    semester: 1,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'SE2030',
    name: 'Testing Frameworks',
    specialization: 'SE',
    year: 2,
    semester: 1,
    durationWeeks: { lectures: 3, lab: 2 }
  },

  // Year 2 Semester 1 (Y2S1) - DS
  {
    code: 'DS2010',
    name: 'Machine Learning Basics',
    specialization: 'DS',
    year: 2,
    semester: 1,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'DS2020',
    name: 'Big Data Concepts',
    specialization: 'DS',
    year: 2,
    semester: 1,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'DS2030',
    name: 'Data Wrangling',
    specialization: 'DS',
    year: 2,
    semester: 1,
    durationWeeks: { lectures: 3, lab: 2 }
  },

  // Year 2 Semester 2 (Y2S2) - IT
  {
    code: 'IT2110',
    name: 'IT Project Management',
    specialization: 'IT',
    year: 2,
    semester: 2,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'IT2120',
    name: 'DevOps Practices',
    specialization: 'IT',
    year: 2,
    semester: 2,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'IT2130',
    name: 'IoT Fundamentals',
    specialization: 'IT',
    year: 2,
    semester: 2,
    durationWeeks: { lectures: 3, lab: 2 }
  },

  // Year 2 Semester 2 (Y2S2) - SE
  {
    code: 'SE2110',
    name: 'Microservices Architecture',
    specialization: 'SE',
    year: 2,
    semester: 2,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'SE2120',
    name: 'CI/CD Pipelines',
    specialization: 'SE',
    year: 2,
    semester: 2,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'SE2130',
    name: 'Containerization',
    specialization: 'SE',
    year: 2,
    semester: 2,
    durationWeeks: { lectures: 3, lab: 2 }
  },

  // Year 2 Semester 2 (Y2S2) - DS
  {
    code: 'DS2110',
    name: 'Predictive Modeling',
    specialization: 'DS',
    year: 2,
    semester: 2,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'DS2120',
    name: 'NoSQL Databases',
    specialization: 'DS',
    year: 2,
    semester: 2,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'DS2130',
    name: 'Feature Engineering',
    specialization: 'DS',
    year: 2,
    semester: 2,
    durationWeeks: { lectures: 3, lab: 2 }
  },

  // Year 3 Semester 1 (Y3S1) - IT
  {
    code: 'IT3010',
    name: 'Enterprise Systems',
    specialization: 'IT',
    year: 3,
    semester: 1,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'IT3020',
    name: 'IT Governance',
    specialization: 'IT',
    year: 3,
    semester: 1,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'IT3030',
    name: 'Virtualization Tech',
    specialization: 'IT',
    year: 3,
    semester: 1,
    durationWeeks: { lectures: 3, lab: 2 }
  },

  // Year 3 Semester 1 (Y3S1) - SE
  {
    code: 'SE3010',
    name: 'Software Security',
    specialization: 'SE',
    year: 3,
    semester: 1,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'SE3020',
    name: 'Cloud-Native Apps',
    specialization: 'SE',
    year: 3,
    semester: 1,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'SE3030',
    name: 'DevSecOps',
    specialization: 'SE',
    year: 3,
    semester: 1,
    durationWeeks: { lectures: 3, lab: 2 }
  },

  // Year 3 Semester 1 (Y3S1) - DS
  {
    code: 'DS3010',
    name: 'Deep Learning',
    specialization: 'DS',
    year: 3,
    semester: 1,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'DS3020',
    name: 'Time Series Analysis',
    specialization: 'DS',
    year: 3,
    semester: 1,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'DS3030',
    name: 'NLP Fundamentals',
    specialization: 'DS',
    year: 3,
    semester: 1,
    durationWeeks: { lectures: 3, lab: 2 }
  },

  // Year 3 Semester 2 (Y3S2) - IT
  {
    code: 'IT3050',
    name: 'IT Service Management',
    specialization: 'IT',
    year: 3,
    semester: 2,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'IT3060',
    name: 'Blockchain Basics',
    specialization: 'IT',
    year: 3,
    semester: 2,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'IT3070',
    name: 'AI for IT Operations',
    specialization: 'IT',
    year: 3,
    semester: 2,
    durationWeeks: { lectures: 3, lab: 2 }
  },

  // Year 3 Semester 2 (Y3S2) - SE
  {
    code: 'SE3050',
    name: 'Software Quality Assurance',
    specialization: 'SE',
    year: 3,
    semester: 2,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'SE3060',
    name: 'Scalable Systems',
    specialization: 'SE',
    year: 3,
    semester: 2,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'SE3070',
    name: 'Legacy System Modernization',
    specialization: 'SE',
    year: 3,
    semester: 2,
    durationWeeks: { lectures: 3, lab: 2 }
  },

  // Year 3 Semester 2 (Y3S2) - DS
  {
    code: 'DS3050',
    name: 'ML Model Deployment',
    specialization: 'DS',
    year: 3,
    semester: 2,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'DS3060',
    name: 'Data Engineering',
    specialization: 'DS',
    year: 3,
    semester: 2,
    durationWeeks: { lectures: 3, lab: 2 }
  },
  {
    code: 'DS3070',
    name: 'Business Intelligence',
    specialization: 'DS',
    year: 3,
    semester: 2,
    durationWeeks: { lectures: 3, lab: 2 }
  }
];

const createCourseModules = async () => {
  try {
    console.log('Starting course module creation...');

    // Check if we should reset existing course modules
    const args = process.argv.slice(2);
    if (args.includes('--reset-courses')) {
      console.log('Resetting course modules...');
      await CourseModule.deleteMany({});
      console.log('All course modules deleted');
    }

    // Get lecturer
    console.log('Finding lecturer...');
    const lecturer = await Staff.findOne({ type: 'lecturer' });
    console.log('Lecturer found:', lecturer ? lecturer.name : 'None');

    if (!lecturer) {
      console.error('No lecturer found. Please run createTestData.js first to create a lecturer.');
      process.exit(1);
    }

    // Check if course modules already exist
    console.log('Checking existing course modules...');
    const existingCount = await CourseModule.countDocuments();
    console.log(`Found ${existingCount} existing course modules`);

    if (existingCount > 0 && !args.includes('--reset-courses')) {
      console.log(`${existingCount} course modules already exist. Use --reset-courses to reset.`);
      process.exit(0);
    }

    // Create all course modules
    console.log(`Creating ${courseModulesData.length} course modules...`);

    // Create course modules
    let createdCount = 0;
    for (const moduleData of courseModulesData) {
      console.log(`Processing module: ${moduleData.code}`);

      try {
        // Find student groups for this module
        console.log(`Finding student groups for ${moduleData.specialization}, Year ${moduleData.year}, Semester ${moduleData.semester}`);

        // Query the database directly to find student groups
        const studentGroups = await mongoose.connection.db.collection('students')
          .distinct('groupCode', {
            specialization: moduleData.specialization,
            academicYear: moduleData.year,
            semester: moduleData.semester,
            groupCode: { $ne: null }
          });

        console.log(`Found ${studentGroups.length} student groups:`, studentGroups);

        // If no student groups found, use a default group
        if (studentGroups.length === 0) {
          console.log('No matching student groups found, using a default group');
          // Find any student group
          const anyGroup = await mongoose.connection.db.collection('students')
            .distinct('groupCode', { groupCode: { $ne: null } });

          if (anyGroup.length > 0) {
            console.log('Using default group:', anyGroup[0]);
            studentGroups.push(anyGroup[0]);
          } else {
            console.error('No student groups found in the database');
            return; // Skip this module
          }
        }

        // Create the course module
        await CourseModule.create({
          ...moduleData,
          staff: lecturer._id,
          studentGroups: studentGroups
        });

        createdCount++;
        console.log(`Created course module: ${moduleData.code} - ${moduleData.name}`);
      } catch (moduleError) {
        console.error(`Error creating module ${moduleData.code}:`, moduleError);
      }
    }

    console.log(`Created ${createdCount} course modules`);
    process.exit(0);
  } catch (error) {
    console.error('Error creating course modules:', error);
    process.exit(1);
  }
};

createCourseModules();

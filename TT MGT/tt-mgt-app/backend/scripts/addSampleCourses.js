const mongoose = require('mongoose');
const dotenv = require('dotenv');
const CourseModule = require('../models/courseModuleModel');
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

// Main function to add sample courses
const addSampleCourses = async () => {
  try {
    // Connect to database
    const conn = await connectDB();
    
    // Check if courses already exist
    const existingCourseCount = await CourseModule.countDocuments();
    console.log(`Current course count: ${existingCourseCount}`);
    
    if (existingCourseCount > 0) {
      const shouldContinue = process.argv.includes('--force');
      if (!shouldContinue) {
        console.log('Course data already exists. Use --force to add anyway.');
        await mongoose.disconnect();
        return;
      }
      console.log('Force flag detected. Adding course data anyway.');
    }
    
    // Get staff data
    const lecturers = await Staff.find({ type: 'lecturer' }).lean();
    const labInstructors = await Staff.find({ type: 'lab-instructor' }).lean();
    
    if (lecturers.length === 0 || labInstructors.length === 0) {
      console.error('No staff data found. Please add staff data first.');
      await mongoose.disconnect();
      return;
    }
    
    console.log(`Found ${lecturers.length} lecturers and ${labInstructors.length} lab instructors.`);
    
    // Group staff by specialization
    const staffBySpecialization = {
      IT: {
        lecturers: lecturers.filter(l => l.specialization === 'IT'),
        labInstructors: labInstructors.filter(l => l.specialization === 'IT')
      },
      SE: {
        lecturers: lecturers.filter(l => l.specialization === 'SE'),
        labInstructors: labInstructors.filter(l => l.specialization === 'SE')
      },
      DS: {
        lecturers: lecturers.filter(l => l.specialization === 'DS'),
        labInstructors: labInstructors.filter(l => l.specialization === 'DS')
      }
    };
    
    // Sample student groups
    const studentGroups = {
      IT: {
        1: {
          1: ['Y1S1IT1', 'Y1S1IT2'],
          2: ['Y1S2IT1', 'Y1S2IT2']
        },
        2: {
          1: ['Y2S1IT1', 'Y2S1IT2'],
          2: ['Y2S2IT1', 'Y2S2IT2']
        },
        3: {
          1: ['Y3S1IT1', 'Y3S1IT2'],
          2: ['Y3S2IT1', 'Y3S2IT2']
        },
        4: {
          1: ['Y4S1IT1', 'Y4S1IT2'],
          2: ['Y4S2IT1', 'Y4S2IT2']
        }
      },
      SE: {
        1: {
          1: ['Y1S1SE1', 'Y1S1SE2'],
          2: ['Y1S2SE1', 'Y1S2SE2']
        },
        2: {
          1: ['Y2S1SE1', 'Y2S1SE2'],
          2: ['Y2S2SE1', 'Y2S2SE2']
        },
        3: {
          1: ['Y3S1SE1', 'Y3S1SE2'],
          2: ['Y3S2SE1', 'Y3S2SE2']
        },
        4: {
          1: ['Y4S1SE1', 'Y4S1SE2'],
          2: ['Y4S2SE1', 'Y4S2SE2']
        }
      },
      DS: {
        1: {
          1: ['Y1S1DS1', 'Y1S1DS2'],
          2: ['Y1S2DS1', 'Y1S2DS2']
        },
        2: {
          1: ['Y2S1DS1', 'Y2S1DS2'],
          2: ['Y2S2DS1', 'Y2S2DS2']
        },
        3: {
          1: ['Y3S1DS1', 'Y3S1DS2'],
          2: ['Y3S2DS1', 'Y3S2DS2']
        },
        4: {
          1: ['Y4S1DS1', 'Y4S1DS2'],
          2: ['Y4S2DS1', 'Y4S2DS2']
        }
      }
    };
    
    // Helper function to get random staff
    const getRandomStaff = (specialization, type) => {
      const staffList = type === 'lecturer' 
        ? staffBySpecialization[specialization].lecturers 
        : staffBySpecialization[specialization].labInstructors;
      
      if (staffList.length === 0) {
        throw new Error(`No ${type} found for specialization ${specialization}`);
      }
      
      return staffList[Math.floor(Math.random() * staffList.length)]._id;
    };
    
    // Create course data
    const courses = [];
    
    // IT Courses
    courses.push(
      // Year 1, Semester 1
      {
        code: 'IT1101',
        name: 'Introduction to Programming',
        specialization: 'IT',
        year: 1,
        semester: 1,
        staff: getRandomStaff('IT', 'lecturer'),
        labInstructor: getRandomStaff('IT', 'lab-instructor'),
        studentGroups: studentGroups.IT[1][1],
        durationWeeks: { lectures: 14, lab: 12 }
      },
      {
        code: 'IT1102',
        name: 'Computer Systems',
        specialization: 'IT',
        year: 1,
        semester: 1,
        staff: getRandomStaff('IT', 'lecturer'),
        labInstructor: getRandomStaff('IT', 'lab-instructor'),
        studentGroups: studentGroups.IT[1][1],
        durationWeeks: { lectures: 14, lab: 12 }
      },
      {
        code: 'IT1103',
        name: 'Mathematics for Computing',
        specialization: 'IT',
        year: 1,
        semester: 1,
        staff: getRandomStaff('IT', 'lecturer'),
        studentGroups: studentGroups.IT[1][1],
        durationWeeks: { lectures: 14, lab: 0 }
      },
      
      // Year 1, Semester 2
      {
        code: 'IT1201',
        name: 'Object-Oriented Programming',
        specialization: 'IT',
        year: 1,
        semester: 2,
        staff: getRandomStaff('IT', 'lecturer'),
        labInstructor: getRandomStaff('IT', 'lab-instructor'),
        studentGroups: studentGroups.IT[1][2],
        durationWeeks: { lectures: 14, lab: 12 }
      },
      {
        code: 'IT1202',
        name: 'Database Systems',
        specialization: 'IT',
        year: 1,
        semester: 2,
        staff: getRandomStaff('IT', 'lecturer'),
        labInstructor: getRandomStaff('IT', 'lab-instructor'),
        studentGroups: studentGroups.IT[1][2],
        durationWeeks: { lectures: 14, lab: 12 }
      },
      {
        code: 'IT1203',
        name: 'Web Development Fundamentals',
        specialization: 'IT',
        year: 1,
        semester: 2,
        staff: getRandomStaff('IT', 'lecturer'),
        labInstructor: getRandomStaff('IT', 'lab-instructor'),
        studentGroups: studentGroups.IT[1][2],
        durationWeeks: { lectures: 14, lab: 12 }
      },
      
      // Year 2, Semester 1
      {
        code: 'IT2101',
        name: 'Data Structures and Algorithms',
        specialization: 'IT',
        year: 2,
        semester: 1,
        staff: getRandomStaff('IT', 'lecturer'),
        labInstructor: getRandomStaff('IT', 'lab-instructor'),
        studentGroups: studentGroups.IT[2][1],
        durationWeeks: { lectures: 14, lab: 12 }
      },
      {
        code: 'IT2102',
        name: 'Computer Networks',
        specialization: 'IT',
        year: 2,
        semester: 1,
        staff: getRandomStaff('IT', 'lecturer'),
        labInstructor: getRandomStaff('IT', 'lab-instructor'),
        studentGroups: studentGroups.IT[2][1],
        durationWeeks: { lectures: 14, lab: 12 }
      },
      {
        code: 'IT2103',
        name: 'Operating Systems',
        specialization: 'IT',
        year: 2,
        semester: 1,
        staff: getRandomStaff('IT', 'lecturer'),
        labInstructor: getRandomStaff('IT', 'lab-instructor'),
        studentGroups: studentGroups.IT[2][1],
        durationWeeks: { lectures: 14, lab: 12 }
      },
      
      // Year 2, Semester 2
      {
        code: 'IT2201',
        name: 'Advanced Programming',
        specialization: 'IT',
        year: 2,
        semester: 2,
        staff: getRandomStaff('IT', 'lecturer'),
        labInstructor: getRandomStaff('IT', 'lab-instructor'),
        studentGroups: studentGroups.IT[2][2],
        durationWeeks: { lectures: 14, lab: 12 }
      },
      {
        code: 'IT2202',
        name: 'Software Engineering',
        specialization: 'IT',
        year: 2,
        semester: 2,
        staff: getRandomStaff('IT', 'lecturer'),
        studentGroups: studentGroups.IT[2][2],
        durationWeeks: { lectures: 14, lab: 0 }
      },
      {
        code: 'IT2203',
        name: 'Web Application Development',
        specialization: 'IT',
        year: 2,
        semester: 2,
        staff: getRandomStaff('IT', 'lecturer'),
        labInstructor: getRandomStaff('IT', 'lab-instructor'),
        studentGroups: studentGroups.IT[2][2],
        durationWeeks: { lectures: 14, lab: 12 }
      }
    );
    
    // SE Courses
    courses.push(
      // Year 1, Semester 1
      {
        code: 'SE1101',
        name: 'Introduction to Software Engineering',
        specialization: 'SE',
        year: 1,
        semester: 1,
        staff: getRandomStaff('SE', 'lecturer'),
        studentGroups: studentGroups.SE[1][1],
        durationWeeks: { lectures: 14, lab: 0 }
      },
      {
        code: 'SE1102',
        name: 'Programming Fundamentals',
        specialization: 'SE',
        year: 1,
        semester: 1,
        staff: getRandomStaff('SE', 'lecturer'),
        labInstructor: getRandomStaff('SE', 'lab-instructor'),
        studentGroups: studentGroups.SE[1][1],
        durationWeeks: { lectures: 14, lab: 12 }
      },
      {
        code: 'SE1103',
        name: 'Discrete Mathematics',
        specialization: 'SE',
        year: 1,
        semester: 1,
        staff: getRandomStaff('SE', 'lecturer'),
        studentGroups: studentGroups.SE[1][1],
        durationWeeks: { lectures: 14, lab: 0 }
      },
      
      // Year 1, Semester 2
      {
        code: 'SE1201',
        name: 'Object-Oriented Programming',
        specialization: 'SE',
        year: 1,
        semester: 2,
        staff: getRandomStaff('SE', 'lecturer'),
        labInstructor: getRandomStaff('SE', 'lab-instructor'),
        studentGroups: studentGroups.SE[1][2],
        durationWeeks: { lectures: 14, lab: 12 }
      },
      {
        code: 'SE1202',
        name: 'Database Systems',
        specialization: 'SE',
        year: 1,
        semester: 2,
        staff: getRandomStaff('SE', 'lecturer'),
        labInstructor: getRandomStaff('SE', 'lab-instructor'),
        studentGroups: studentGroups.SE[1][2],
        durationWeeks: { lectures: 14, lab: 12 }
      },
      {
        code: 'SE1203',
        name: 'Software Requirements Engineering',
        specialization: 'SE',
        year: 1,
        semester: 2,
        staff: getRandomStaff('SE', 'lecturer'),
        studentGroups: studentGroups.SE[1][2],
        durationWeeks: { lectures: 14, lab: 0 }
      },
      
      // Year 2, Semester 1
      {
        code: 'SE2101',
        name: 'Data Structures and Algorithms',
        specialization: 'SE',
        year: 2,
        semester: 1,
        staff: getRandomStaff('SE', 'lecturer'),
        labInstructor: getRandomStaff('SE', 'lab-instructor'),
        studentGroups: studentGroups.SE[2][1],
        durationWeeks: { lectures: 14, lab: 12 }
      },
      {
        code: 'SE2102',
        name: 'Software Design and Architecture',
        specialization: 'SE',
        year: 2,
        semester: 1,
        staff: getRandomStaff('SE', 'lecturer'),
        studentGroups: studentGroups.SE[2][1],
        durationWeeks: { lectures: 14, lab: 0 }
      },
      {
        code: 'SE2103',
        name: 'Web Application Development',
        specialization: 'SE',
        year: 2,
        semester: 1,
        staff: getRandomStaff('SE', 'lecturer'),
        labInstructor: getRandomStaff('SE', 'lab-instructor'),
        studentGroups: studentGroups.SE[2][1],
        durationWeeks: { lectures: 14, lab: 12 }
      },
      
      // Year 2, Semester 2
      {
        code: 'SE2201',
        name: 'Software Testing and Quality Assurance',
        specialization: 'SE',
        year: 2,
        semester: 2,
        staff: getRandomStaff('SE', 'lecturer'),
        labInstructor: getRandomStaff('SE', 'lab-instructor'),
        studentGroups: studentGroups.SE[2][2],
        durationWeeks: { lectures: 14, lab: 12 }
      },
      {
        code: 'SE2202',
        name: 'Mobile Application Development',
        specialization: 'SE',
        year: 2,
        semester: 2,
        staff: getRandomStaff('SE', 'lecturer'),
        labInstructor: getRandomStaff('SE', 'lab-instructor'),
        studentGroups: studentGroups.SE[2][2],
        durationWeeks: { lectures: 14, lab: 12 }
      },
      {
        code: 'SE2203',
        name: 'Software Project Management',
        specialization: 'SE',
        year: 2,
        semester: 2,
        staff: getRandomStaff('SE', 'lecturer'),
        studentGroups: studentGroups.SE[2][2],
        durationWeeks: { lectures: 14, lab: 0 }
      }
    );
    
    // DS Courses
    courses.push(
      // Year 1, Semester 1
      {
        code: 'DS1101',
        name: 'Introduction to Data Science',
        specialization: 'DS',
        year: 1,
        semester: 1,
        staff: getRandomStaff('DS', 'lecturer'),
        studentGroups: studentGroups.DS[1][1],
        durationWeeks: { lectures: 14, lab: 0 }
      },
      {
        code: 'DS1102',
        name: 'Programming for Data Science',
        specialization: 'DS',
        year: 1,
        semester: 1,
        staff: getRandomStaff('DS', 'lecturer'),
        labInstructor: getRandomStaff('DS', 'lab-instructor'),
        studentGroups: studentGroups.DS[1][1],
        durationWeeks: { lectures: 14, lab: 12 }
      },
      {
        code: 'DS1103',
        name: 'Statistics for Data Science',
        specialization: 'DS',
        year: 1,
        semester: 1,
        staff: getRandomStaff('DS', 'lecturer'),
        studentGroups: studentGroups.DS[1][1],
        durationWeeks: { lectures: 14, lab: 0 }
      },
      
      // Year 1, Semester 2
      {
        code: 'DS1201',
        name: 'Data Wrangling and Visualization',
        specialization: 'DS',
        year: 1,
        semester: 2,
        staff: getRandomStaff('DS', 'lecturer'),
        labInstructor: getRandomStaff('DS', 'lab-instructor'),
        studentGroups: studentGroups.DS[1][2],
        durationWeeks: { lectures: 14, lab: 12 }
      },
      {
        code: 'DS1202',
        name: 'Database Systems for Data Science',
        specialization: 'DS',
        year: 1,
        semester: 2,
        staff: getRandomStaff('DS', 'lecturer'),
        labInstructor: getRandomStaff('DS', 'lab-instructor'),
        studentGroups: studentGroups.DS[1][2],
        durationWeeks: { lectures: 14, lab: 12 }
      },
      {
        code: 'DS1203',
        name: 'Linear Algebra for Data Science',
        specialization: 'DS',
        year: 1,
        semester: 2,
        staff: getRandomStaff('DS', 'lecturer'),
        studentGroups: studentGroups.DS[1][2],
        durationWeeks: { lectures: 14, lab: 0 }
      },
      
      // Year 2, Semester 1
      {
        code: 'DS2101',
        name: 'Machine Learning Fundamentals',
        specialization: 'DS',
        year: 2,
        semester: 1,
        staff: getRandomStaff('DS', 'lecturer'),
        labInstructor: getRandomStaff('DS', 'lab-instructor'),
        studentGroups: studentGroups.DS[2][1],
        durationWeeks: { lectures: 14, lab: 12 }
      },
      {
        code: 'DS2102',
        name: 'Big Data Technologies',
        specialization: 'DS',
        year: 2,
        semester: 1,
        staff: getRandomStaff('DS', 'lecturer'),
        labInstructor: getRandomStaff('DS', 'lab-instructor'),
        studentGroups: studentGroups.DS[2][1],
        durationWeeks: { lectures: 14, lab: 12 }
      },
      {
        code: 'DS2103',
        name: 'Data Mining',
        specialization: 'DS',
        year: 2,
        semester: 1,
        staff: getRandomStaff('DS', 'lecturer'),
        labInstructor: getRandomStaff('DS', 'lab-instructor'),
        studentGroups: studentGroups.DS[2][1],
        durationWeeks: { lectures: 14, lab: 12 }
      },
      
      // Year 2, Semester 2
      {
        code: 'DS2201',
        name: 'Deep Learning',
        specialization: 'DS',
        year: 2,
        semester: 2,
        staff: getRandomStaff('DS', 'lecturer'),
        labInstructor: getRandomStaff('DS', 'lab-instructor'),
        studentGroups: studentGroups.DS[2][2],
        durationWeeks: { lectures: 14, lab: 12 }
      },
      {
        code: 'DS2202',
        name: 'Natural Language Processing',
        specialization: 'DS',
        year: 2,
        semester: 2,
        staff: getRandomStaff('DS', 'lecturer'),
        labInstructor: getRandomStaff('DS', 'lab-instructor'),
        studentGroups: studentGroups.DS[2][2],
        durationWeeks: { lectures: 14, lab: 12 }
      },
      {
        code: 'DS2203',
        name: 'Data Science Project',
        specialization: 'DS',
        year: 2,
        semester: 2,
        staff: getRandomStaff('DS', 'lecturer'),
        labInstructor: getRandomStaff('DS', 'lab-instructor'),
        studentGroups: studentGroups.DS[2][2],
        durationWeeks: { lectures: 14, lab: 12 }
      }
    );
    
    // Insert course data
    const result = await CourseModule.insertMany(courses);
    console.log(`${result.length} courses added successfully.`);
    
    // Disconnect from database
    await mongoose.disconnect();
    console.log('Database connection closed.');
  } catch (error) {
    console.error(`Error adding sample courses: ${error.message}`);
    process.exit(1);
  }
};

// Run the function
addSampleCourses();

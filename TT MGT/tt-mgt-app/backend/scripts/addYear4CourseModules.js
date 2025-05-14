const mongoose = require('mongoose');
const CourseModule = require('../models/courseModuleModel');

// MongoDB connection string
const MONGO_URI = 'mongodb://localhost:27017/tt-mgt-db';

const addCourseModules = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // Course modules for Year 4 Semester 1 IT
    const y4s1itModules = [
      {
        code: 'IT4101',
        name: 'Advanced Web Technologies',
        specialization: 'IT',
        year: 4,
        semester: 1,
        staff: '6818a23f6d6faabd0d60fa29', // Nimal Perera
        labInstructor: '6818a2b2834945f8161f864f', // Asanka Jayawardena
        studentGroups: ['Y4S1IT1'],
        durationWeeks: {
          lectures: 3,
          lab: 2
        }
      },
      {
        code: 'IT4102',
        name: 'Enterprise Systems Integration',
        specialization: 'IT',
        year: 4,
        semester: 1,
        staff: '6818a2b2834945f8161f864c', // Priyanka Gunawardena
        labInstructor: '6818a2b2834945f8161f8652', // Malini Karunaratne
        studentGroups: ['Y4S1IT1'],
        durationWeeks: {
          lectures: 3,
          lab: 2
        }
      },
      {
        code: 'IT4103',
        name: 'IT Project Management',
        specialization: 'IT',
        year: 4,
        semester: 1,
        staff: '6818a2b2834945f8161f8661', // Mahesh Herath
        labInstructor: '6818a2b2834945f8161f8655', // Lasith Weerasinghe
        studentGroups: ['Y4S1IT1'],
        durationWeeks: {
          lectures: 3,
          lab: 2
        }
      }
    ];

    // Course modules for Year 4 Semester 1 DS
    const y4s1dsModules = [
      {
        code: 'DS4101',
        name: 'Advanced Machine Learning',
        specialization: 'DS',
        year: 4,
        semester: 1,
        staff: '6818a2b2834945f8161f864e', // Dilini Bandara
        labInstructor: '6818a2b2834945f8161f864b', // Sunil Fernando
        studentGroups: ['Y4S1DS1'],
        durationWeeks: {
          lectures: 3,
          lab: 2
        }
      },
      {
        code: 'DS4102',
        name: 'Big Data Analytics',
        specialization: 'DS',
        year: 4,
        semester: 1,
        staff: '6818a2b2834945f8161f8651', // Rohan Ranasinghe
        labInstructor: '6818a2b2834945f8161f8654', // Deepika Seneviratne
        studentGroups: ['Y4S1DS1'],
        durationWeeks: {
          lectures: 3,
          lab: 2
        }
      },
      {
        code: 'DS4103',
        name: 'Natural Language Processing',
        specialization: 'DS',
        year: 4,
        semester: 1,
        staff: '6818a2b2834945f8161f865a', // Nilmini Wickramasinghe
        labInstructor: '6818a2b2834945f8161f8657', // Dinesh A Mendis
        studentGroups: ['Y4S1DS1'],
        durationWeeks: {
          lectures: 3,
          lab: 2
        }
      }
    ];

    // Course modules for Year 4 Semester 2 IT
    const y4s2itModules = [
      {
        code: 'IT4201',
        name: 'Cloud Computing',
        specialization: 'IT',
        year: 4,
        semester: 2,
        staff: '6818a2b2834945f8161f8664', // Dilrukshi Senanayake
        labInstructor: '6818a2b2834945f8161f8658', // Amali Fonseka
        studentGroups: ['Y4S2IT1'],
        durationWeeks: {
          lectures: 3,
          lab: 2
        }
      },
      {
        code: 'IT4202',
        name: 'IT Security and Governance',
        specialization: 'IT',
        year: 4,
        semester: 2,
        staff: '6818a2b2834945f8161f866d', // Gayan Cooray
        labInstructor: '6818a2b2834945f8161f865b', // Prasad Ratnayake
        studentGroups: ['Y4S2IT1'],
        durationWeeks: {
          lectures: 3,
          lab: 2
        }
      },
      {
        code: 'IT4203',
        name: 'Mobile Application Development',
        specialization: 'IT',
        year: 4,
        semester: 2,
        staff: '6818a23f6d6faabd0d60fa29', // Nimal Perera
        labInstructor: '6818a2b2834945f8161f865e', // Samanthi Liyanage
        studentGroups: ['Y4S2IT1'],
        durationWeeks: {
          lectures: 3,
          lab: 2
        }
      }
    ];

    // Course modules for Year 4 Semester 2 SE
    const y4s2seModules = [
      {
        code: 'SE4201',
        name: 'Software Quality Assurance',
        specialization: 'SE',
        year: 4,
        semester: 2,
        staff: '6818a2b2834945f8161f864d', // Chaminda Silva
        labInstructor: '6818a2b2834945f8161f864a', // Kamala Wijesinghe
        studentGroups: ['Y4S2SE1'],
        durationWeeks: {
          lectures: 3,
          lab: 2
        }
      },
      {
        code: 'SE4202',
        name: 'Software Architecture',
        specialization: 'SE',
        year: 4,
        semester: 2,
        staff: '6818a2b2834945f8161f8653', // Ajith Rajapaksa
        labInstructor: '6818a2b2834945f8161f8650', // Kumari Dissanayake
        studentGroups: ['Y4S2SE1'],
        durationWeeks: {
          lectures: 3,
          lab: 2
        }
      },
      {
        code: 'SE4203',
        name: 'DevOps and Continuous Integration',
        specialization: 'SE',
        year: 4,
        semester: 2,
        staff: '6818a2b2834945f8161f8656', // Shanthi Gunasekara
        labInstructor: '6818a2b2834945f8161f8659', // Ruwan Samaraweera
        studentGroups: ['Y4S2SE1'],
        durationWeeks: {
          lectures: 3,
          lab: 2
        }
      }
    ];

    // Course modules for Year 4 Semester 2 DS
    const y4s2dsModules = [
      {
        code: 'DS4201',
        name: 'Deep Learning',
        specialization: 'DS',
        year: 4,
        semester: 2,
        staff: '6818a2b2834945f8161f865d', // Thilak Nanayakkara
        labInstructor: '6818a2b2834945f8161f8663', // Nuwan Weerakoon
        studentGroups: ['Y4S2DS1'],
        durationWeeks: {
          lectures: 3,
          lab: 2
        }
      },
      {
        code: 'DS4202',
        name: 'Computer Vision',
        specialization: 'DS',
        year: 4,
        semester: 2,
        staff: '6818a2b2834945f8161f8660', // Ishara Pathirana
        labInstructor: '6818a2b2834945f8161f8654', // Deepika Seneviratne
        studentGroups: ['Y4S2DS1'],
        durationWeeks: {
          lectures: 3,
          lab: 2
        }
      },
      {
        code: 'DS4203',
        name: 'Data Science for Business Intelligence',
        specialization: 'DS',
        year: 4,
        semester: 2,
        staff: '6818a2b2834945f8161f8666', // Tharaka Peiris
        labInstructor: '6818a2b2834945f8161f8657', // Dinesh A Mendis
        studentGroups: ['Y4S2DS1'],
        durationWeeks: {
          lectures: 3,
          lab: 2
        }
      }
    ];

    // Combine all modules
    const allModules = [
      ...y4s1itModules,
      ...y4s1dsModules,
      ...y4s2itModules,
      ...y4s2seModules,
      ...y4s2dsModules
    ];

    // Insert all modules
    for (const module of allModules) {
      try {
        // Check if module already exists
        const existingModule = await CourseModule.findOne({ code: module.code });
        if (existingModule) {
          console.log(`Module ${module.code} already exists, skipping...`);
          continue;
        }

        // Create and save the module
        const courseModule = new CourseModule(module);
        await courseModule.save();
        console.log(`Successfully created course module ${module.code}`);
      } catch (error) {
        console.error(`Error creating module ${module.code}:`, error.message);
      }
    }

    // Verify the modules were created
    console.log('\nVerifying created modules:');
    
    console.log('\nYear 4 Semester 1 IT Modules:');
    const y4s1itCount = await CourseModule.countDocuments({ specialization: 'IT', year: 4, semester: 1 });
    console.log(`Found ${y4s1itCount} modules`);
    
    console.log('\nYear 4 Semester 1 DS Modules:');
    const y4s1dsCount = await CourseModule.countDocuments({ specialization: 'DS', year: 4, semester: 1 });
    console.log(`Found ${y4s1dsCount} modules`);
    
    console.log('\nYear 4 Semester 2 IT Modules:');
    const y4s2itCount = await CourseModule.countDocuments({ specialization: 'IT', year: 4, semester: 2 });
    console.log(`Found ${y4s2itCount} modules`);
    
    console.log('\nYear 4 Semester 2 SE Modules:');
    const y4s2seCount = await CourseModule.countDocuments({ specialization: 'SE', year: 4, semester: 2 });
    console.log(`Found ${y4s2seCount} modules`);
    
    console.log('\nYear 4 Semester 2 DS Modules:');
    const y4s2dsCount = await CourseModule.countDocuments({ specialization: 'DS', year: 4, semester: 2 });
    console.log(`Found ${y4s2dsCount} modules`);
  } catch (error) {
    console.error('Error creating course modules:', error);
  } finally {
    // Close the MongoDB connection
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

// Run the function
addCourseModules();

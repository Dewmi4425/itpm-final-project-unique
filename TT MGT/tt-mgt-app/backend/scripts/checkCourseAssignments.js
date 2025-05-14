const mongoose = require('mongoose');
const CourseModule = require('../models/courseModuleModel');
const Student = require('../models/studentModel');

// MongoDB connection string
const MONGO_URI = 'mongodb://localhost:27017/tt-mgt-db';

async function checkCourseAssignments() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // Get all student groups
    const studentGroups = await Student.aggregate([
      { $match: { groupCode: { $ne: null } } },
      {
        $group: {
          _id: '$groupCode',
          studentCount: { $sum: 1 },
          semester: { $first: '$semester' },
          specialization: { $first: '$specialization' },
          academicYear: { $first: '$academicYear' }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    console.log(`Found ${studentGroups.length} student groups`);
    
    // Get all course modules
    const courseModules = await CourseModule.find();
    console.log(`Found ${courseModules.length} course modules`);
    
    // Check if each student group has course modules assigned
    console.log('\nChecking course module assignments for each student group:');
    
    let totalAssignments = 0;
    
    for (const group of studentGroups) {
      const groupCode = group._id;
      const { academicYear, semester, specialization } = group;
      
      // Find course modules for this group
      const groupModules = courseModules.filter(module =>
        module.specialization === specialization &&
        module.year === academicYear &&
        module.semester === semester &&
        module.studentGroups.includes(groupCode)
      );
      
      console.log(`\nGroup: ${groupCode} (${specialization}, Year ${academicYear}, Semester ${semester})`);
      console.log(`Found ${groupModules.length} course modules assigned to this group`);
      
      if (groupModules.length === 0) {
        console.log('WARNING: No course modules assigned to this group!');
      } else {
        console.log('Assigned course modules:');
        groupModules.forEach(module => {
          console.log(`- ${module.code}: ${module.name}`);
          
          // Check if the module has staff and lab instructors
          if (!module.staff) {
            console.log(`  WARNING: No staff assigned to ${module.code}`);
          }
          
          if (module.durationWeeks.lab > 0 && !module.labInstructor) {
            console.log(`  WARNING: No lab instructor assigned to ${module.code} (has ${module.durationWeeks.lab} lab hours)`);
          }
        });
      }
      
      totalAssignments += groupModules.length;
    }
    
    console.log(`\nTotal course module assignments: ${totalAssignments}`);
    
    // Disconnect from MongoDB
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  } catch (error) {
    console.error('Error checking course assignments:', error);
  }
}

// Run the function
checkCourseAssignments();

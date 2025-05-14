const mongoose = require('mongoose');
const CourseModule = require('../models/courseModuleModel');
const Staff = require('../models/staffModel');
const Student = require('../models/studentModel');

// MongoDB connection string
const MONGO_URI = 'mongodb://localhost:27017/tt-mgt-db';

async function fixCourseModules() {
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

    // Get all staff members
    const allStaff = await Staff.find();
    console.log(`Found ${allStaff.length} staff members`);

    // Group staff by specialization and type
    const staffBySpecialization = {};

    allStaff.forEach(staff => {
      const { specialization, type } = staff;

      if (!staffBySpecialization[specialization]) {
        staffBySpecialization[specialization] = {
          lecturers: [],
          labInstructors: []
        };
      }

      if (type === 'lecturer') {
        staffBySpecialization[specialization].lecturers.push(staff);
      } else if (type === 'lab-instructor') {
        staffBySpecialization[specialization].labInstructors.push(staff);
      }
    });

    // Log staff distribution
    console.log('\nStaff distribution by specialization:');
    for (const specialization in staffBySpecialization) {
      const { lecturers, labInstructors } = staffBySpecialization[specialization];
      console.log(`${specialization}: ${lecturers.length} lecturers, ${labInstructors.length} lab instructors`);
    }

    // Check for modules without staff or lab instructors
    console.log('\nChecking for modules without staff or lab instructors:');

    const modulesWithoutStaff = courseModules.filter(module => !module.staff);
    const modulesWithoutLabInstructor = courseModules.filter(module =>
      module.durationWeeks.lab > 0 && !module.labInstructor
    );

    console.log(`Modules without staff: ${modulesWithoutStaff.length}`);
    if (modulesWithoutStaff.length > 0) {
      modulesWithoutStaff.forEach(module => {
        console.log(`- ${module.code}: ${module.name} (${module.specialization})`);
      });
    }

    console.log(`Modules with lab hours but no lab instructor: ${modulesWithoutLabInstructor.length}`);
    if (modulesWithoutLabInstructor.length > 0) {
      modulesWithoutLabInstructor.forEach(module => {
        console.log(`- ${module.code}: ${module.name} (${module.specialization}, ${module.durationWeeks.lab} lab hours)`);
      });
    }

    // Fix course modules
    console.log('\nFixing course modules...');

    let updatedCount = 0;

    for (const module of courseModules) {
      let updated = false;

      // Check if the module has staff assigned
      if (!module.staff) {
        const specialization = module.specialization;
        const availableLecturers = staffBySpecialization[specialization]?.lecturers || [];

        if (availableLecturers.length > 0) {
          // Assign a random lecturer
          const randomIndex = Math.floor(Math.random() * availableLecturers.length);
          module.staff = availableLecturers[randomIndex]._id;
          console.log(`Assigned lecturer ${availableLecturers[randomIndex].name} to ${module.code}`);
          updated = true;
        }
      }

      // Check if the module has lab hours but no lab instructor
      if (module.durationWeeks.lab > 0 && !module.labInstructor) {
        const specialization = module.specialization;
        const availableLabInstructors = staffBySpecialization[specialization]?.labInstructors || [];

        if (availableLabInstructors.length > 0) {
          // Assign a random lab instructor
          const randomIndex = Math.floor(Math.random() * availableLabInstructors.length);
          module.labInstructor = availableLabInstructors[randomIndex]._id;
          console.log(`Assigned lab instructor ${availableLabInstructors[randomIndex].name} to ${module.code}`);
          updated = true;
        }
      }

      // Check if the module has student groups assigned
      if (module.studentGroups.length === 0) {
        // Find matching student groups
        const matchingGroups = studentGroups.filter(group =>
          group.specialization === module.specialization &&
          group.academicYear === module.year &&
          group.semester === module.semester
        );

        if (matchingGroups.length > 0) {
          module.studentGroups = matchingGroups.map(group => group._id);
          console.log(`Assigned ${matchingGroups.length} student groups to ${module.code}`);
          updated = true;
        }
      }

      // Save the module if updated
      if (updated) {
        await module.save();
        updatedCount++;
      }
    }

    console.log(`\nUpdated ${updatedCount} course modules`);

    // Disconnect from MongoDB
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  } catch (error) {
    console.error('Error fixing course modules:', error);
  }
}

// Run the function
fixCourseModules();

const mongoose = require('mongoose');
const CourseModule = require('../models/courseModuleModel');
const Staff = require('../models/staffModel');

// MongoDB connection string
const MONGO_URI = 'mongodb://localhost:27017/tt-mgt-db';

// Create a new schema for storing multiple staff assignments
const createMultiStaffAssignmentSchema = async () => {
  try {
    // Define the schema
    const staffAssignmentSchema = new mongoose.Schema({
      courseModule: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'CourseModule',
        required: true
      },
      lecturers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Staff'
      }],
      labInstructors: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Staff'
      }],
      createdAt: {
        type: Date,
        default: Date.now
      }
    });

    // Create a compound index for courseModule
    staffAssignmentSchema.index({ courseModule: 1 }, { unique: true });

    // Check if the model is already registered
    try {
      // Try to get the model if it already exists
      return mongoose.model('StaffAssignment');
    } catch (e) {
      // If the model doesn't exist, create it
      const StaffAssignment = mongoose.model('StaffAssignment', staffAssignmentSchema);
      console.log('Created StaffAssignment model');
      return StaffAssignment;
    }
  } catch (error) {
    console.error('Error creating StaffAssignment schema:', error);
    throw error;
  }
};

// Function to assign staff to course modules
const assignStaffToCourseModules = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // Create or get the StaffAssignment model
    const StaffAssignment = await createMultiStaffAssignmentSchema();

    // Get all course modules
    const courseModules = await CourseModule.find();
    console.log(`Found ${courseModules.length} course modules`);

    // Get all staff members grouped by specialization and type
    const staffBySpecialization = {
      IT: {
        lecturers: [],
        labInstructors: []
      },
      SE: {
        lecturers: [],
        labInstructors: []
      },
      DS: {
        lecturers: [],
        labInstructors: []
      }
    };

    const allStaff = await Staff.find();
    console.log(`Found ${allStaff.length} staff members`);

    // Group staff by specialization and type
    allStaff.forEach(staff => {
      if (staff.type === 'lecturer') {
        staffBySpecialization[staff.specialization].lecturers.push(staff);
      } else if (staff.type === 'lab-instructor') {
        staffBySpecialization[staff.specialization].labInstructors.push(staff);
      }
    });

    // Log staff distribution
    console.log('\nStaff Distribution:');
    for (const spec of ['IT', 'SE', 'DS']) {
      console.log(`${spec} - Lecturers: ${staffBySpecialization[spec].lecturers.length}, Lab Instructors: ${staffBySpecialization[spec].labInstructors.length}`);
    }

    // Function to get random staff members
    const getRandomStaff = (staffArray, count) => {
      if (!staffArray.length) return [];

      // Shuffle array and take the first 'count' elements
      const shuffled = [...staffArray].sort(() => 0.5 - Math.random());
      return shuffled.slice(0, Math.min(count, shuffled.length));
    };

    // Process each course module
    let updatedCount = 0;
    let assignmentCount = 0;

    for (const module of courseModules) {
      const spec = module.specialization;

      // Randomly decide how many lecturers to assign (1-3)
      const lecturerCount = Math.floor(Math.random() * 3) + 1;

      // Get random lecturers for this specialization
      const lecturers = getRandomStaff(staffBySpecialization[spec].lecturers, lecturerCount);

      // Assign primary lecturer to the course module (for backward compatibility)
      if (lecturers.length > 0) {
        module.staff = lecturers[0]._id;
      }

      // Initialize lab instructors array
      let labInstructors = [];

      // Decide whether to assign lab instructors (if module has lab component)
      if (module.durationWeeks.lab > 0) {
        // Randomly decide how many lab instructors to assign (1-2)
        const labInstructorCount = Math.floor(Math.random() * 2) + 1;

        // Get random lab instructors for this specialization
        labInstructors = getRandomStaff(staffBySpecialization[spec].labInstructors, labInstructorCount);

        // Assign primary lab instructor to the course module (for backward compatibility)
        if (labInstructors.length > 0) {
          module.labInstructor = labInstructors[0]._id;
        }
      }

      // Save the updated module
      await module.save();
      updatedCount++;

      // Create or update the staff assignment record
      const staffAssignment = await StaffAssignment.findOneAndUpdate(
        { courseModule: module._id },
        {
          courseModule: module._id,
          lecturers: lecturers.map(l => l._id),
          labInstructors: labInstructors.map(l => l._id)
        },
        { upsert: true, new: true }
      );

      assignmentCount++;

      console.log(`Updated module ${module.code}: ${module.name}`);
      console.log(`  Assigned ${lecturers.length} lecturer(s): ${lecturers.map(l => l.name).join(', ') || 'None'}`);
      if (module.durationWeeks.lab > 0) {
        console.log(`  Assigned ${labInstructors.length} lab instructor(s): ${labInstructors.map(l => l.name).join(', ') || 'None'}`);
      }
    }

    console.log(`\nSuccessfully updated ${updatedCount} course modules`);
    console.log(`Created/updated ${assignmentCount} staff assignments`);

    // Verify the updates
    const verifyAssignments = await StaffAssignment.find()
      .populate('courseModule', 'code name specialization')
      .populate('lecturers', 'name staffId type specialization')
      .populate('labInstructors', 'name staffId type specialization')
      .limit(5);

    console.log('\nSample Staff Assignments:');
    verifyAssignments.forEach(assignment => {
      console.log(`${assignment.courseModule.code}: ${assignment.courseModule.name} (${assignment.courseModule.specialization})`);
      console.log(`  Lecturers (${assignment.lecturers.length}):`);
      assignment.lecturers.forEach(lecturer => {
        console.log(`    - ${lecturer.name} (${lecturer.staffId})`);
      });
      console.log(`  Lab Instructors (${assignment.labInstructors.length}):`);
      assignment.labInstructors.forEach(instructor => {
        console.log(`    - ${instructor.name} (${instructor.staffId})`);
      });
    });

  } catch (error) {
    console.error('Error assigning staff to course modules:', error);
  } finally {
    // Close the MongoDB connection
    await mongoose.disconnect();
    console.log('\nDisconnected from MongoDB');
  }
};

// Run the function
assignStaffToCourseModules();

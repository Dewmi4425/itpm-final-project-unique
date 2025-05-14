const mongoose = require('mongoose');

// MongoDB connection string
const MONGO_URI = 'mongodb://localhost:27017/tt-mgt-db';

// Function to check multi-staff assignments
const checkMultiStaffAssignments = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');
    
    // Define the schema for multiple staff assignments (to match the existing one)
    const multiStaffSchema = new mongoose.Schema({
      courseModuleId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'CourseModule',
        required: true
      },
      courseCode: String,
      courseName: String,
      specialization: String,
      lecturers: [{
        staffId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Staff'
        },
        name: String,
        email: String,
        staffCode: String
      }],
      labInstructors: [{
        staffId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Staff'
        },
        name: String,
        email: String,
        staffCode: String
      }]
    });
    
    // Get the model
    let MultiStaffAssignment;
    try {
      MultiStaffAssignment = mongoose.model('MultiStaffAssignment');
    } catch (e) {
      MultiStaffAssignment = mongoose.model('MultiStaffAssignment', multiStaffSchema);
    }
    
    // Get all assignments
    const assignments = await MultiStaffAssignment.find();
    console.log(`Found ${assignments.length} multi-staff assignments`);
    
    // Calculate statistics
    const stats = {
      totalLecturers: 0,
      totalLabInstructors: 0,
      modulesWith1Lecturer: 0,
      modulesWith2Lecturers: 0,
      modulesWith3Lecturers: 0,
      modulesWith0LabInstructors: 0,
      modulesWith1LabInstructor: 0,
      modulesWith2LabInstructors: 0,
      bySpecialization: {
        IT: { count: 0, lecturers: 0, labInstructors: 0 },
        SE: { count: 0, lecturers: 0, labInstructors: 0 },
        DS: { count: 0, lecturers: 0, labInstructors: 0 }
      }
    };
    
    // Process each assignment
    assignments.forEach(assignment => {
      // Count lecturers and lab instructors
      stats.totalLecturers += assignment.lecturers.length;
      stats.totalLabInstructors += assignment.labInstructors.length;
      
      // Count modules by number of lecturers
      if (assignment.lecturers.length === 1) stats.modulesWith1Lecturer++;
      if (assignment.lecturers.length === 2) stats.modulesWith2Lecturers++;
      if (assignment.lecturers.length === 3) stats.modulesWith3Lecturers++;
      
      // Count modules by number of lab instructors
      if (assignment.labInstructors.length === 0) stats.modulesWith0LabInstructors++;
      if (assignment.labInstructors.length === 1) stats.modulesWith1LabInstructor++;
      if (assignment.labInstructors.length === 2) stats.modulesWith2LabInstructors++;
      
      // Count by specialization
      const spec = assignment.specialization;
      if (spec && stats.bySpecialization[spec]) {
        stats.bySpecialization[spec].count++;
        stats.bySpecialization[spec].lecturers += assignment.lecturers.length;
        stats.bySpecialization[spec].labInstructors += assignment.labInstructors.length;
      }
    });
    
    // Display statistics
    console.log('\nAssignment Statistics:');
    console.log('=====================');
    console.log(`Total Modules: ${assignments.length}`);
    console.log(`Total Lecturers Assigned: ${stats.totalLecturers}`);
    console.log(`Total Lab Instructors Assigned: ${stats.totalLabInstructors}`);
    console.log(`Average Lecturers per Module: ${(stats.totalLecturers / assignments.length).toFixed(2)}`);
    console.log(`Average Lab Instructors per Module: ${(stats.totalLabInstructors / assignments.length).toFixed(2)}`);
    
    console.log('\nModules by Number of Lecturers:');
    console.log(`1 Lecturer: ${stats.modulesWith1Lecturer} (${(stats.modulesWith1Lecturer / assignments.length * 100).toFixed(2)}%)`);
    console.log(`2 Lecturers: ${stats.modulesWith2Lecturers} (${(stats.modulesWith2Lecturers / assignments.length * 100).toFixed(2)}%)`);
    console.log(`3 Lecturers: ${stats.modulesWith3Lecturers} (${(stats.modulesWith3Lecturers / assignments.length * 100).toFixed(2)}%)`);
    
    console.log('\nModules by Number of Lab Instructors:');
    console.log(`0 Lab Instructors: ${stats.modulesWith0LabInstructors} (${(stats.modulesWith0LabInstructors / assignments.length * 100).toFixed(2)}%)`);
    console.log(`1 Lab Instructor: ${stats.modulesWith1LabInstructor} (${(stats.modulesWith1LabInstructor / assignments.length * 100).toFixed(2)}%)`);
    console.log(`2 Lab Instructors: ${stats.modulesWith2LabInstructors} (${(stats.modulesWith2LabInstructors / assignments.length * 100).toFixed(2)}%)`);
    
    console.log('\nAssignments by Specialization:');
    for (const spec of ['IT', 'SE', 'DS']) {
      const specStats = stats.bySpecialization[spec];
      console.log(`${spec} Modules: ${specStats.count}`);
      console.log(`  Lecturers: ${specStats.lecturers} (Avg: ${(specStats.lecturers / specStats.count).toFixed(2)} per module)`);
      console.log(`  Lab Instructors: ${specStats.labInstructors} (Avg: ${(specStats.labInstructors / specStats.count).toFixed(2)} per module)`);
    }
    
    // Display sample assignments
    console.log('\nSample Assignments:');
    for (let i = 0; i < Math.min(5, assignments.length); i++) {
      const assignment = assignments[i];
      console.log(`\n${assignment.courseCode}: ${assignment.courseName} (${assignment.specialization})`);
      console.log(`Lecturers (${assignment.lecturers.length}):`);
      assignment.lecturers.forEach(lecturer => {
        console.log(`  - ${lecturer.name} (${lecturer.staffCode})`);
      });
      console.log(`Lab Instructors (${assignment.labInstructors.length}):`);
      assignment.labInstructors.forEach(instructor => {
        console.log(`  - ${instructor.name} (${instructor.staffCode})`);
      });
    }
    
  } catch (error) {
    console.error('Error checking multi-staff assignments:', error);
  } finally {
    // Close the MongoDB connection
    await mongoose.disconnect();
    console.log('\nDisconnected from MongoDB');
  }
};

// Run the function
checkMultiStaffAssignments();

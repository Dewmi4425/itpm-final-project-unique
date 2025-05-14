const mongoose = require('mongoose');
const Staff = require('../models/staffModel');
const CourseModule = require('../models/courseModuleModel');
require('dotenv').config();

// Connect to MongoDB
console.log('Connecting to MongoDB...');
console.log('MONGO_URI:', process.env.MONGO_URI);
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.error('MongoDB Connection Error:', err));

const assignLabInstructors = async () => {
  try {
    console.log('Starting lab instructor assignment...');
    
    // Get all lab instructors by specialization
    const labInstructors = {};
    
    for (const spec of ['IT', 'SE', 'DS']) {
      labInstructors[spec] = await Staff.find({ type: 'lab-instructor', specialization: spec });
      console.log(`Found ${labInstructors[spec].length} lab instructors for ${spec}`);
    }

    // Get all course modules
    const courseModules = await CourseModule.find({});
    console.log(`Found ${courseModules.length} course modules`);

    // Create a new field in the CourseModule model for lab instructors
    // First, check if the field exists
    const hasLabInstructorField = courseModules[0] && courseModules[0].labInstructor !== undefined;
    
    if (!hasLabInstructorField) {
      console.log('Adding labInstructor field to CourseModule schema...');
      
      // Add the field to the schema
      mongoose.model('CourseModule').schema.add({
        labInstructor: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Staff'
        }
      });
      
      console.log('Added labInstructor field to CourseModule schema');
    }

    // Assign lab instructors to course modules
    let updatedCount = 0;
    for (const module of courseModules) {
      const spec = module.specialization;
      
      // Skip if no lab instructors for this specialization
      if (!labInstructors[spec] || labInstructors[spec].length === 0) {
        console.log(`Skipping ${module.code} - No lab instructors available for ${spec}`);
        continue;
      }

      // Assign a lab instructor based on module code (to distribute evenly)
      const labInstructorIndex = parseInt(module.code.slice(-2)) % labInstructors[spec].length;
      const labInstructor = labInstructors[spec][labInstructorIndex];
      
      // Update the module with the lab instructor
      module.labInstructor = labInstructor._id;
      
      // Save the module
      await module.save();
      
      updatedCount++;
      console.log(`Assigned ${labInstructor.name} as lab instructor to ${module.code} - ${module.name}`);
    }

    console.log(`Updated ${updatedCount} course modules with lab instructor assignments`);
    process.exit(0);
  } catch (error) {
    console.error('Error assigning lab instructors:', error);
    process.exit(1);
  }
};

assignLabInstructors();

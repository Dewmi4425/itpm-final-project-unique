const mongoose = require('mongoose');
const { Schema } = mongoose;

// MongoDB connection string
const MONGO_URI = 'mongodb://localhost:27017/tt-mgt-db';

// Define the course module schema
const courseModuleSchema = new Schema({
  code: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  specialization: {
    type: String,
    required: true,
    enum: ['IT', 'SE', 'DS']
  },
  year: {
    type: Number,
    required: true,
    min: 1,
    max: 4
  },
  semester: {
    type: Number,
    required: true,
    enum: [1, 2]
  },
  staff: {
    type: Schema.Types.ObjectId,
    ref: 'Staff'
  },
  labInstructor: {
    type: Schema.Types.ObjectId,
    ref: 'Staff'
  },
  studentGroups: [{
    type: String
  }],
  durationWeeks: {
    lectures: {
      type: Number,
      default: 0
    },
    lab: {
      type: Number,
      default: 0
    }
  }
});

// Create the model
const CourseModule = mongoose.model('CourseModule', courseModuleSchema);

const addCourseModule = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // Create a new course module
    const courseModule = new CourseModule({
      code: 'SE4101',
      name: 'Advanced Software Engineering',
      specialization: 'SE',
      year: 4,
      semester: 1,
      staff: '6818a2b2834945f8161f864d', // Chaminda Silva
      labInstructor: '6818a2b2834945f8161f864a', // Kamala Wijesinghe
      studentGroups: ['Y4S1SE1'],
      durationWeeks: {
        lectures: 3,
        lab: 2
      }
    });

    // Save the course module
    await courseModule.save();
    console.log('Successfully created course module SE4101');

    // Create another course module
    const courseModule2 = new CourseModule({
      code: 'SE4102',
      name: 'Software Project Management',
      specialization: 'SE',
      year: 4,
      semester: 1,
      staff: '6818a2b2834945f8161f8653', // Ajith Rajapaksa
      labInstructor: '6818a2b2834945f8161f8650', // Kumari Dissanayake
      studentGroups: ['Y4S1SE1'],
      durationWeeks: {
        lectures: 3,
        lab: 2
      }
    });

    // Save the course module
    await courseModule2.save();
    console.log('Successfully created course module SE4102');

    // Create a third course module
    const courseModule3 = new CourseModule({
      code: 'SE4103',
      name: 'Enterprise Application Development',
      specialization: 'SE',
      year: 4,
      semester: 1,
      staff: '6818a2b2834945f8161f8656', // Shanthi Gunasekara
      labInstructor: '6818a2b2834945f8161f8659', // Ruwan Samaraweera
      studentGroups: ['Y4S1SE1'],
      durationWeeks: {
        lectures: 3,
        lab: 2
      }
    });

    // Save the course module
    await courseModule3.save();
    console.log('Successfully created course module SE4103');

    // Verify the course modules were created
    const modules = await CourseModule.find({ specialization: 'SE', year: 4, semester: 1 });
    console.log(`Found ${modules.length} course modules for SE Year 4 Semester 1`);
  } catch (error) {
    console.error('Error creating course modules:', error);
  } finally {
    // Close the MongoDB connection
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

// Run the function
addCourseModule();

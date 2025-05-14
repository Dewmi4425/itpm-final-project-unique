const mongoose = require('mongoose');

const studentSchema = mongoose.Schema(
  {
    studentId: {
      type: String,
      required: true,
      // Removed unique: true to avoid potential duplicate index
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
    },
    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      enum: [1, 2], // Only semesters 1 and 2 are allowed
    },
    specialization: {
      type: String,
      required: [true, 'Specialization is required'],
      enum: ['IT', 'SE', 'DS'], // IT, SE, and DS specializations are allowed
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      // Removed unique: true to avoid duplicate index
      trim: true,
      lowercase: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email address',
      ],
    },
    academicYear: {
      type: Number,
      required: [true, 'Academic year is required'],
      enum: [1, 2, 3, 4], // Only years 1, 2, 3, and 4 are allowed
    },
    groupCode: {
      type: String,
      trim: true,
      default: null,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Create a compound index for semester and specialization
studentSchema.index({ semester: 1, specialization: 1 });

// Create a unique index for email
studentSchema.index({ email: 1 }, { unique: true });

// Create a unique index for studentId
studentSchema.index({ studentId: 1 }, { unique: true });

// Helper method to generate group code
studentSchema.statics.generateGroupCode = function(academicYear, semester, specialization, groupNumber) {
  // Format: Y{academicYear}S{semester}{specialization}{groupNumber}
  // Example: Y3S2IT2.1
  return `Y${academicYear}S${semester}${specialization}${groupNumber}`;
};

// Helper method to generate student ID
studentSchema.statics.generateStudentId = async function(specialization, semester, academicYear) {
  // Format: {specialization}{semester}{academicYear}{sequential number}
  // Example: ITS2314

  // Get the prefix
  const prefix = `${specialization}${semester}${academicYear}`;

  // Find the highest sequential number for this prefix
  const highestStudent = await this.findOne(
    { studentId: new RegExp(`^${prefix}\\d{3}$`) },
    { studentId: 1 },
    { sort: { studentId: -1 } }
  );

  let sequentialNumber = 1;

  if (highestStudent) {
    // Extract the sequential number from the highest student ID
    const match = highestStudent.studentId.match(/\d{3}$/);
    if (match) {
      sequentialNumber = parseInt(match[0]) + 1;
    }
  }

  // Format the sequential number to have 3 digits
  const formattedNumber = String(sequentialNumber).padStart(3, '0');

  return `${prefix}${formattedNumber}`;
};

const Student = mongoose.model('Student', studentSchema);

module.exports = Student;

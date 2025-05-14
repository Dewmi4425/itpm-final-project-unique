const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const courseModuleSchema = mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Course code is required'],
      // Removed unique: true to avoid duplicate index
      trim: true,
      uppercase: true,
    },
    name: {
      type: String,
      required: [true, 'Course name is required'],
      trim: true,
    },
    specialization: {
      type: String,
      required: [true, 'Specialization is required'],
      enum: ['IT', 'SE', 'DS'], // IT, SE, and DS specializations are allowed
      trim: true,
    },
    type: {
      type: String,
      enum: ['lecture', 'lab', 'both'],
      default: 'both',
    },
    year: {
      type: Number,
      required: [true, 'Academic year is required'],
      enum: [1, 2, 3, 4], // Only years 1, 2, 3, and 4 are allowed
    },
    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      enum: [1, 2], // Only semesters 1 and 2 are allowed
    },
    staff: {
      type: Schema.Types.ObjectId,
      ref: 'Staff',
      required: [true, 'Staff is required'],
    },

    labInstructor: {
      type: Schema.Types.ObjectId,
      ref: 'Staff',
      default: null,
    },

    studentGroups: {
      type: [String],
      required: [true, 'At least one student group is required'],
      validate: {
        validator: function(v) {
          return Array.isArray(v) && v.length > 0;
        },
        message: 'At least one student group must be selected'
      }
    },
    durationWeeks: {
      lectures: {
        type: Number,
        required: [true, 'Lecture duration in weeks is required'],
        min: [1, 'Lecture duration must be at least 1 week'],
      },
      lab: {
        type: Number,
        required: [true, 'Lab duration in weeks is required'],
        min: [0, 'Lab duration cannot be negative'],
      },
    },
    durationHours: {
      lectures: {
        type: Number,
        default: 1,
      },
      lab: {
        type: Number,
        default: 2,
      },
    },
    spaceRequirements: {
      type: Schema.Types.ObjectId,
      ref: 'Student',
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

// Create a compound index for specialization, year, and semester
courseModuleSchema.index({ specialization: 1, year: 1, semester: 1 });

// Create a unique index for course code
courseModuleSchema.index({ code: 1 }, { unique: true });

const CourseModule = mongoose.model('CourseModule', courseModuleSchema);

module.exports = CourseModule;

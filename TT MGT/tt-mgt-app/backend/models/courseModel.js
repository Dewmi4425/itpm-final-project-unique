const mongoose = require('mongoose');

const courseSchema = mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Course code is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    name: {
      type: String,
      required: [true, 'Course name is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    credits: {
      type: Number,
      required: [true, 'Credits are required'],
      min: [1, 'Credits must be at least 1'],
      max: [6, 'Credits cannot exceed 6'],
    },
    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      enum: [1, 2],
    },
    academicYear: {
      type: Number,
      required: [true, 'Academic year is required'],
      enum: [1, 2, 3, 4],
    },
    specialization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Specialization',
      required: [true, 'Specialization is required'],
    },
    type: {
      type: String,
      enum: ['lecture', 'lab', 'both'],
      default: 'lecture',
    },
    lectureHours: {
      type: Number,
      default: 0,
    },
    labHours: {
      type: Number,
      default: 0,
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

const Course = mongoose.model('Course', courseSchema);

module.exports = Course;

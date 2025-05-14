const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Define the schema for a timetable slot
const timetableSlotSchema = new Schema({
  day: {
    type: String,
    enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
    required: true
  },
  startTime: {
    type: String,
    required: true,
    match: [/^(([01]\d|2[0-3]):([0-5]\d))|((0?[1-9]|1[0-2]):([0-5]\d)\s*(AM|PM))$/, 'Please enter a valid time']
  },
  endTime: {
    type: String,
    required: true,
    match: [/^(([01]\d|2[0-3]):([0-5]\d))|((0?[1-9]|1[0-2]):([0-5]\d)\s*(AM|PM))$/, 'Please enter a valid time']
  },
  courseModule: {
    type: Schema.Types.ObjectId,
    ref: 'CourseModule',
    required: function() {
      return this.sessionType !== 'lunch';
    }
  },
  courseCode: {
    type: String,
    required: true
  },
  courseName: {
    type: String,
    required: true
  },
  sessionType: {
    type: String,
    enum: ['lecture', 'lab', 'lunch'],
    required: true
  },
  staff: {
    type: Schema.Types.ObjectId,
    ref: 'Staff',
    required: function() {
      return this.sessionType !== 'lunch';
    }
  },
  staffName: {
    type: String,
    required: true
  },
  location: {
    type: Schema.Types.ObjectId,
    ref: 'Hall',
    required: function() {
      return this.sessionType !== 'lunch';
    }
  },
  locationName: {
    type: String,
    required: true
  },
  studentGroup: {
    type: String,
    required: true
  }
});

// Define the schema for a timetable
const timetableSchema = new Schema({
  name: {
    type: String,
    required: true
  },
  academicYear: {
    type: Number,
    required: true,
    enum: [1, 2, 3, 4]
  },
  semester: {
    type: Number,
    required: true,
    enum: [1, 2]
  },
  specialization: {
    type: String,
    required: true,
    enum: ['IT', 'SE', 'DS']
  },
  studentGroup: {
    type: String,
    required: true
  },
  slots: [timetableSlotSchema],
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Create compound indexes
timetableSchema.index({ studentGroup: 1 }, { unique: true });
timetableSchema.index({ academicYear: 1, semester: 1, specialization: 1 });

const Timetable = mongoose.model('Timetable', timetableSchema);

module.exports = Timetable;

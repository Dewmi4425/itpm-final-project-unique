const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const oneOffEventSchema = new Schema({
  title: {
    type: String,
    required: [true, 'Event title is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Event description is required'],
    trim: true
  },
  eventType: {
    type: String,
    enum: ['guest_lecture', 'workshop', 'seminar', 'other'],
    required: [true, 'Event type is required']
  },
  studentGroup: {
    type: String,
    required: [true, 'Student group is required']
  },
  academicYear: {
    type: Number,
    required: [true, 'Academic year is required'],
    enum: [1, 2, 3, 4]
  },
  semester: {
    type: Number,
    required: [true, 'Semester is required'],
    enum: [1, 2]
  },
  specialization: {
    type: String,
    required: [true, 'Specialization is required'],
    enum: ['IT', 'SE', 'DS']
  },
  date: {
    type: Date,
    required: [true, 'Event date is required']
  },
  startTime: {
    type: String,
    required: [true, 'Start time is required'],
    match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Please enter a valid time in 24-hour format (HH:MM)']
  },
  endTime: {
    type: String,
    required: [true, 'End time is required'],
    match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Please enter a valid time in 24-hour format (HH:MM)']
  },
  duration: {
    type: Number,
    required: [true, 'Duration in minutes is required'],
    min: [30, 'Duration must be at least 30 minutes']
  },
  location: {
    type: Schema.Types.ObjectId,
    ref: 'Hall',
    required: [true, 'Location is required']
  },
  presenter: {
    name: {
      type: String,
      required: [true, 'Presenter name is required']
    },
    email: {
      type: String,
      required: false,
      match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email address']
    },
    organization: {
      type: String,
      required: false
    }
  },
  staffInCharge: {
    type: Schema.Types.ObjectId,
    ref: 'Staff',
    required: [true, 'Staff in charge is required']
  },
  status: {
    type: String,
    enum: ['scheduled', 'cancelled', 'completed'],
    default: 'scheduled'
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

const OneOffEvent = mongoose.model('OneOffEvent', oneOffEventSchema);

module.exports = OneOffEvent;

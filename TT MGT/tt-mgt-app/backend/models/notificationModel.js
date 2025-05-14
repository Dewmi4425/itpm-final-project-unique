const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    message: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['timetable-outdated', 'info', 'warning', 'error', 'success'],
      default: 'info',
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    targetUsers: {
      type: [String],
      enum: ['admin', 'staff', 'student', 'all'],
      default: ['admin'],
    },
    relatedEntity: {
      type: String,
      enum: ['course', 'hall', 'staff', 'student', 'timetable', 'other'],
      default: 'other',
    },
    actionRequired: {
      type: Boolean,
      default: false,
    },
    actionLink: {
      type: String,
      default: '',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

// Add index for faster queries
notificationSchema.index({ createdAt: -1 });
notificationSchema.index({ targetUsers: 1 });
notificationSchema.index({ isRead: 1 });

const Notification = mongoose.model('Notification', notificationSchema);

module.exports = Notification;

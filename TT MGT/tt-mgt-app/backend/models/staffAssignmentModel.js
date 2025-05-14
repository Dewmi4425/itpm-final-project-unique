const mongoose = require('mongoose');

const staffAssignmentSchema = mongoose.Schema(
  {
    staff: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'StaffProfile',
      required: true,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    assignmentType: {
      type: String,
      enum: ['lecture', 'lab'],
      required: true,
    },
    academicYear: {
      type: Number,
      required: true,
      enum: [1, 2, 3, 4],
    },
    semester: {
      type: Number,
      required: true,
      enum: [1, 2],
    },
    group: {
      type: String,
      trim: true,
    },
    schedule: [
      {
        day: {
          type: String,
          enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
          required: true,
        },
        startTime: {
          type: String,
          required: true,
          // Format: HH:MM (24-hour)
          match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Please enter a valid time in HH:MM format'],
        },
        endTime: {
          type: String,
          required: true,
          // Format: HH:MM (24-hour)
          match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Please enter a valid time in HH:MM format'],
        },
        hall: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Hall',
          required: true,
        },
      },
    ],
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Create a compound index for staff, course, and assignment type
staffAssignmentSchema.index({ staff: 1, course: 1, assignmentType: 1 }, { unique: true });

// Method to check for schedule conflicts
staffAssignmentSchema.statics.checkConflicts = async function(staffId, scheduleItems, excludeAssignmentId = null) {
  const conflicts = [];
  
  // For each schedule item, check if there's a conflict
  for (const item of scheduleItems) {
    const { day, startTime, endTime, hall } = item;
    
    // Convert times to minutes for easier comparison
    const startMinutes = timeToMinutes(startTime);
    const endMinutes = timeToMinutes(endTime);
    
    // Find assignments that might conflict
    const query = {
      staff: staffId,
      'schedule.day': day,
    };
    
    // Exclude the current assignment if updating
    if (excludeAssignmentId) {
      query._id = { $ne: excludeAssignmentId };
    }
    
    const potentialConflicts = await this.find(query)
      .populate('course', 'name code')
      .populate('staff', 'staffId')
      .lean();
    
    // Check each potential conflict
    for (const assignment of potentialConflicts) {
      for (const scheduleItem of assignment.schedule) {
        if (scheduleItem.day === day) {
          const existingStartMinutes = timeToMinutes(scheduleItem.startTime);
          const existingEndMinutes = timeToMinutes(scheduleItem.endTime);
          
          // Check if times overlap
          if (
            (startMinutes >= existingStartMinutes && startMinutes < existingEndMinutes) ||
            (endMinutes > existingStartMinutes && endMinutes <= existingEndMinutes) ||
            (startMinutes <= existingStartMinutes && endMinutes >= existingEndMinutes)
          ) {
            conflicts.push({
              assignment,
              conflictingSchedule: scheduleItem,
              newSchedule: item,
            });
          }
        }
      }
    }
    
    // Also check for hall conflicts (same hall, same time)
    const hallConflictQuery = {
      'schedule.day': day,
      'schedule.hall': hall,
    };
    
    if (excludeAssignmentId) {
      hallConflictQuery._id = { $ne: excludeAssignmentId };
    }
    
    const potentialHallConflicts = await this.find(hallConflictQuery)
      .populate('course', 'name code')
      .populate('staff', 'staffId')
      .lean();
    
    for (const assignment of potentialHallConflicts) {
      for (const scheduleItem of assignment.schedule) {
        if (scheduleItem.day === day && scheduleItem.hall.toString() === hall.toString()) {
          const existingStartMinutes = timeToMinutes(scheduleItem.startTime);
          const existingEndMinutes = timeToMinutes(scheduleItem.endTime);
          
          // Check if times overlap
          if (
            (startMinutes >= existingStartMinutes && startMinutes < existingEndMinutes) ||
            (endMinutes > existingStartMinutes && endMinutes <= existingEndMinutes) ||
            (startMinutes <= existingStartMinutes && endMinutes >= existingEndMinutes)
          ) {
            conflicts.push({
              assignment,
              conflictingSchedule: scheduleItem,
              newSchedule: item,
              type: 'hall',
            });
          }
        }
      }
    }
  }
  
  return conflicts;
};

// Helper function to convert time string to minutes
function timeToMinutes(timeString) {
  const [hours, minutes] = timeString.split(':').map(Number);
  return hours * 60 + minutes;
}

const StaffAssignment = mongoose.model('StaffAssignment', staffAssignmentSchema);

module.exports = StaffAssignment;

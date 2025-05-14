const mongoose = require('mongoose');

const timeSlotSchema = mongoose.Schema({
  day: {
    type: String,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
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
});

const scheduleItemSchema = mongoose.Schema({
  courseCode: {
    type: String,
    required: true,
    trim: true,
  },
  courseName: {
    type: String,
    required: true,
    trim: true,
  },
  hall: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hall',
    required: true,
  },
  staff: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Staff',
    required: true,
  },
  studentGroups: {
    type: [String],
    required: true,
    validate: {
      validator: function(v) {
        return Array.isArray(v) && v.length > 0;
      },
      message: 'At least one student group must be selected'
    }
  },
  timeSlot: timeSlotSchema,
  type: {
    type: String,
    enum: ['lecture', 'lab'],
    required: true,
  },
});

const scheduleSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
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
    specialization: {
      type: String,
      required: true,
      enum: ['IT', 'SE', 'DS'],
      trim: true,
    },
    scheduleItems: [scheduleItemSchema],
    isActive: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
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

// Helper method to check for conflicts in a schedule
scheduleSchema.methods.checkConflicts = function() {
  const conflicts = [];
  const scheduleItems = this.scheduleItems;
  
  // Helper function to convert time to minutes for easier comparison
  const timeToMinutes = (time) => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  };
  
  // Check for conflicts
  for (let i = 0; i < scheduleItems.length; i++) {
    const item1 = scheduleItems[i];
    const day1 = item1.timeSlot.day;
    const start1 = timeToMinutes(item1.timeSlot.startTime);
    const end1 = timeToMinutes(item1.timeSlot.endTime);
    const hall1 = item1.hall.toString();
    const staff1 = item1.staff.toString();
    const groups1 = item1.studentGroups;
    
    for (let j = i + 1; j < scheduleItems.length; j++) {
      const item2 = scheduleItems[j];
      const day2 = item2.timeSlot.day;
      const start2 = timeToMinutes(item2.timeSlot.startTime);
      const end2 = timeToMinutes(item2.timeSlot.endTime);
      const hall2 = item2.hall.toString();
      const staff2 = item2.staff.toString();
      const groups2 = item2.studentGroups;
      
      // Skip if different days
      if (day1 !== day2) continue;
      
      // Check if times overlap
      const timesOverlap = (
        (start1 >= start2 && start1 < end2) ||
        (end1 > start2 && end1 <= end2) ||
        (start1 <= start2 && end1 >= end2)
      );
      
      if (!timesOverlap) continue;
      
      // Check for hall conflicts
      if (hall1 === hall2) {
        conflicts.push({
          type: 'hall',
          item1,
          item2,
          message: `Hall conflict: ${item1.courseCode} and ${item2.courseCode} are scheduled in the same hall (${hall1}) at overlapping times on ${day1}`
        });
      }
      
      // Check for staff conflicts
      if (staff1 === staff2) {
        conflicts.push({
          type: 'staff',
          item1,
          item2,
          message: `Staff conflict: ${item1.courseCode} and ${item2.courseCode} are scheduled with the same staff at overlapping times on ${day1}`
        });
      }
      
      // Check for student group conflicts
      const groupsOverlap = groups1.some(g1 => groups2.includes(g1));
      if (groupsOverlap) {
        conflicts.push({
          type: 'studentGroup',
          item1,
          item2,
          message: `Student group conflict: ${item1.courseCode} and ${item2.courseCode} are scheduled for overlapping student groups at overlapping times on ${day1}`
        });
      }
    }
  }
  
  return conflicts;
};

const Schedule = mongoose.model('Schedule', scheduleSchema);

module.exports = Schedule;

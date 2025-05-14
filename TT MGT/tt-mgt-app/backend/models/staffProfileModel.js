const mongoose = require('mongoose');

const staffProfileSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    staffId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['lecturer', 'lab-instructor', 'both'],
      required: true,
    },
    assignedSpecializations: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Specialization',
      },
    ],
    availability: {
      days: [
        {
          type: String,
          enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        },
      ],
      hours: [
        {
          start: {
            type: String,
            required: true,
            // Format: HH:MM (24-hour)
            match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Please enter a valid time in HH:MM format'],
          },
          end: {
            type: String,
            required: true,
            // Format: HH:MM (24-hour)
            match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Please enter a valid time in HH:MM format'],
          },
          day: {
            type: String,
            enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
            required: true,
          },
        },
      ],
    },
    maxHoursPerWeek: {
      type: Number,
      default: 40,
      min: [1, 'Maximum hours per week must be at least 1'],
      max: [60, 'Maximum hours per week cannot exceed 60'],
    },
    bio: {
      type: String,
      trim: true,
    },
    contactNumber: {
      type: String,
      trim: true,
    },
    office: {
      type: String,
      trim: true,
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

// Generate a unique staff ID
staffProfileSchema.statics.generateStaffId = async function(type, firstName, lastName) {
  // Format: {type first letter}{first letter of first name}{first letter of last name}{sequential number}
  // Example: LJD001 for Lecturer John Doe
  
  // Get the prefix
  const typePrefix = type === 'lecturer' ? 'L' : type === 'lab-instructor' ? 'I' : 'S';
  const namePrefix = (firstName.charAt(0) + lastName.charAt(0)).toUpperCase();
  const prefix = `${typePrefix}${namePrefix}`;
  
  // Find the highest sequential number for this prefix
  const highestStaff = await this.findOne(
    { staffId: new RegExp(`^${prefix}\\d{3}$`) },
    { staffId: 1 },
    { sort: { staffId: -1 } }
  );
  
  let sequentialNumber = 1;
  
  if (highestStaff) {
    // Extract the sequential number from the highest staff ID
    const match = highestStaff.staffId.match(/\d{3}$/);
    if (match) {
      sequentialNumber = parseInt(match[0]) + 1;
    }
  }
  
  // Format the sequential number to have 3 digits
  const formattedNumber = String(sequentialNumber).padStart(3, '0');
  
  return `${prefix}${formattedNumber}`;
};

const StaffProfile = mongoose.model('StaffProfile', staffProfileSchema);

module.exports = StaffProfile;

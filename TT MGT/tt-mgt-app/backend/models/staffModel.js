const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const staffSchema = mongoose.Schema(
  {
    staffId: {
      type: String,
      required: true,
      unique: true, // Add unique constraint
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Staff name is required'],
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
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
    },
    type: {
      type: String,
      enum: ['lecturer', 'lab-instructor'],
      required: [true, 'Staff type is required'],
    },
    specialization: {
      type: String,
      required: [true, 'Specialization is required'],
      enum: ['IT', 'SE', 'DS'], // IT, SE, and DS specializations are allowed
      trim: true,
    },
    availability: {
      monday: [
        {
          start: {
            type: String,
            required: true,
            // Format: HH:MM (24-hour) or h:MM AM/PM
            match: [/^(([01]\d|2[0-3]):([0-5]\d))|((0?[1-9]|1[0-2]):([0-5]\d)\s*(AM|PM))$/, 'Please enter a valid time'],
          },
          end: {
            type: String,
            required: true,
            // Format: HH:MM (24-hour) or h:MM AM/PM
            match: [/^(([01]\d|2[0-3]):([0-5]\d))|((0?[1-9]|1[0-2]):([0-5]\d)\s*(AM|PM))$/, 'Please enter a valid time'],
          }
        }
      ],
      tuesday: [
        {
          start: {
            type: String,
            required: true,
            match: [/^(([01]\d|2[0-3]):([0-5]\d))|((0?[1-9]|1[0-2]):([0-5]\d)\s*(AM|PM))$/, 'Please enter a valid time'],
          },
          end: {
            type: String,
            required: true,
            match: [/^(([01]\d|2[0-3]):([0-5]\d))|((0?[1-9]|1[0-2]):([0-5]\d)\s*(AM|PM))$/, 'Please enter a valid time'],
          }
        }
      ],
      wednesday: [
        {
          start: {
            type: String,
            required: true,
            match: [/^(([01]\d|2[0-3]):([0-5]\d))|((0?[1-9]|1[0-2]):([0-5]\d)\s*(AM|PM))$/, 'Please enter a valid time'],
          },
          end: {
            type: String,
            required: true,
            match: [/^(([01]\d|2[0-3]):([0-5]\d))|((0?[1-9]|1[0-2]):([0-5]\d)\s*(AM|PM))$/, 'Please enter a valid time'],
          }
        }
      ],
      thursday: [
        {
          start: {
            type: String,
            required: true,
            match: [/^(([01]\d|2[0-3]):([0-5]\d))|((0?[1-9]|1[0-2]):([0-5]\d)\s*(AM|PM))$/, 'Please enter a valid time'],
          },
          end: {
            type: String,
            required: true,
            match: [/^(([01]\d|2[0-3]):([0-5]\d))|((0?[1-9]|1[0-2]):([0-5]\d)\s*(AM|PM))$/, 'Please enter a valid time'],
          }
        }
      ],
      friday: [
        {
          start: {
            type: String,
            required: true,
            match: [/^(([01]\d|2[0-3]):([0-5]\d))|((0?[1-9]|1[0-2]):([0-5]\d)\s*(AM|PM))$/, 'Please enter a valid time'],
          },
          end: {
            type: String,
            required: true,
            match: [/^(([01]\d|2[0-3]):([0-5]\d))|((0?[1-9]|1[0-2]):([0-5]\d)\s*(AM|PM))$/, 'Please enter a valid time'],
          }
        }
      ]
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

// Hash password before saving
staffSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Ensure availability data is correctly formatted
staffSchema.pre('save', function (next) {
  console.log('Pre-save hook for availability called');

  // Initialize availability if it doesn't exist
  if (!this.availability) {
    console.log('Initializing empty availability');
    this.availability = {
      monday: [],
      tuesday: [],
      wednesday: [],
      thursday: [],
      friday: []
    };
  }

  // Ensure each day has an array
  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
  days.forEach(day => {
    if (!this.availability[day]) {
      console.log(`Initializing empty ${day} array`);
      this.availability[day] = [];
    } else if (!Array.isArray(this.availability[day])) {
      console.log(`Converting ${day} to array`);
      this.availability[day] = [];
    }
  });

  // Log the availability data
  console.log('Availability data in pre-save hook:', JSON.stringify(this.availability, null, 2));

  next();
});

// Method to check if password matches
staffSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Add explicit index for email to ensure uniqueness
staffSchema.index({ email: 1 }, { unique: true });

// Helper method to generate staff ID
staffSchema.statics.generateStaffId = async function() {
  // Format: SID{sequential number}
  // Example: SID001

  // Find all staff IDs that match the pattern SID followed by digits
  const allStaff = await this.find(
    { staffId: /^SID\d+$/ },
    { staffId: 1 }
  );

  console.log(`Found ${allStaff.length} staff IDs for generating new ID`);

  let maxNumber = 0;

  // Find the highest number used in any staff ID
  allStaff.forEach(staff => {
    const match = staff.staffId.match(/^SID(\d+)$/);
    if (match && match[1]) {
      const num = parseInt(match[1], 10);
      if (num > maxNumber) {
        maxNumber = num;
      }
    }
  });

  // Increment the highest number
  const nextNumber = maxNumber + 1;
  console.log(`Next staff ID number: ${nextNumber}`);

  // Format the number to have at least 3 digits
  const formattedNumber = String(nextNumber).padStart(3, '0');
  const newStaffId = `SID${formattedNumber}`;

  console.log(`Generated new staff ID: ${newStaffId}`);

  // Double-check that this ID doesn't already exist
  const existingStaff = await this.findOne({ staffId: newStaffId });
  if (existingStaff) {
    console.log(`Staff ID ${newStaffId} already exists, generating a new one`);
    // If it does exist (which shouldn't happen), add a timestamp to make it unique
    const timestamp = Date.now().toString().slice(-4);
    return `SID${formattedNumber}${timestamp}`;
  }

  return newStaffId;
};

// Static method to add time slot
staffSchema.statics.addTimeSlot = async function(staffId, day, timeSlot) {
  if (!['monday', 'tuesday', 'wednesday', 'thursday', 'friday'].includes(day)) {
    throw new Error('Invalid day of the week');
  }

  const updateQuery = {};
  updateQuery[`availability.${day}`] = timeSlot;

  return this.findByIdAndUpdate(
    staffId,
    { $push: updateQuery },
    { new: true }
  );
};

// Static method to remove time slot
staffSchema.statics.removeTimeSlot = async function(staffId, day, slotId) {
  if (!['monday', 'tuesday', 'wednesday', 'thursday', 'friday'].includes(day)) {
    throw new Error('Invalid day of the week');
  }

  const updateQuery = {};
  updateQuery[`availability.${day}`] = { _id: slotId };

  return this.findByIdAndUpdate(
    staffId,
    { $pull: updateQuery },
    { new: true }
  );
};

// Static method to update all availability
staffSchema.statics.updateAvailability = async function(staffId, availability) {
  return this.findByIdAndUpdate(
    staffId,
    { availability },
    { new: true }
  );
};

// Instance method to get formatted availability
staffSchema.methods.getFormattedAvailability = function() {
  const availability = {};
  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];

  days.forEach(day => {
    availability[day] = this.availability[day].length > 0
      ? this.availability[day].map(slot => `${slot.start} - ${slot.end}`).join(', ')
      : 'No availability set';
  });

  return availability;
};

const Staff = mongoose.model('Staff', staffSchema);

module.exports = Staff;

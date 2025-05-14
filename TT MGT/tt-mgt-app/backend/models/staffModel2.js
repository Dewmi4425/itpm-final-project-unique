const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const timeSlotSchema = new mongoose.Schema({
  start: { type: String, required: true }, // Format: "9:00 AM"
  end: { type: String, required: true }    // Format: "5:00 PM"
});

const availabilitySchema = new mongoose.Schema({
  monday: [timeSlotSchema],
  tuesday: [timeSlotSchema],
  wednesday: [timeSlotSchema],
  thursday: [timeSlotSchema],
  friday: [timeSlotSchema]
});

const staffSchema = new mongoose.Schema({
  staffId: {
    type: String,
    unique: true,
    sparse: true
  },
  fullName: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters long']
  },
  staffType: {
    type: String,
    required: [true, 'Staff type is required'],
    enum: {
      values: ['Professor', 'Senior Lecturer', 'Lecturer', 'Assistant Lecturer', 'Visiting Lecturer'],
      message: '{VALUE} is not a valid staff type'
    }
  },
  specialization: {
    type: String,
    required: [true, 'Specialization is required'],
    enum: {
      values: ['Information Technology (IT)', 'Software Engineering (SE)', 'Data Science (DS)', 'Computer Science (CS)'],
      message: '{VALUE} is not a valid specialization'
    }
  },
  availability: {
    type: availabilitySchema,
    default: () => ({
      monday: [],
      tuesday: [],
      wednesday: [],
      thursday: [],
      friday: []
    })
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Update the updatedAt field before saving
staffSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Hash password before saving
staffSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Static method to add time slot
staffSchema.statics.addTimeSlot = async function(staffId, day, timeSlot) {
  if (!['monday', 'tuesday', 'wednesday', 'thursday', 'friday'].includes(day)) {
    throw new Error('Invalid day of the week');
  }

  return this.findByIdAndUpdate(
    staffId,
    { $push: { [`availability.${day}`]: timeSlot } },
    { new: true }
  );
};

// Static method to remove time slot
staffSchema.statics.removeTimeSlot = async function(staffId, day, slotId) {
  if (!['monday', 'tuesday', 'wednesday', 'thursday', 'friday'].includes(day)) {
    throw new Error('Invalid day of the week');
  }

  return this.findByIdAndUpdate(
    staffId,
    { $pull: { [`availability.${day}`]: { _id: slotId } } },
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

// Virtual for staff title and name
staffSchema.virtual('titleName').get(function() {
  return this.fullName.startsWith('Dr.') || this.fullName.startsWith('Prof.') 
    ? this.fullName 
    : `${this.staffType.split(' ')[0]}. ${this.fullName}`;
});

// Method to check if password matches
staffSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Helper method to generate staff ID
staffSchema.statics.generateStaffId = async function() {
  // Format: SID{sequential number}
  // Example: SID001

  // Find the highest sequential number
  const highestStaff = await this.findOne(
    { staffId: /^SID\d{3}$/ },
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

  return `SID${formattedNumber}`;
};

const Staff = mongoose.model('Staff2', staffSchema);

module.exports = Staff;

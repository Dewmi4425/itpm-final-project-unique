const mongoose = require('mongoose');

const hallSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Hall name is required'],
      unique: true,
      trim: true,
    },
    capacity: {
      type: Number,
      required: [true, 'Capacity is required'],
      min: [1, 'Capacity must be at least 1'],
      validate: {
        validator: function(value) {
          // Lecture halls must have a capacity of max 10
          if (this.type === 'lecture' && value > 10) {
            return false;
          }
          // Labs must have a capacity of max 10
          if (this.type === 'lab' && value > 10) {
            return false;
          }
          return true;
        },
        message: function(props) {
          if (props.value > 10 && this.type === 'lecture') {
            return 'Lecture halls must have a capacity of maximum 10';
          }
          if (props.value > 10 && this.type === 'lab') {
            return 'Labs must have a capacity of maximum 10';
          }
          return 'Invalid capacity';
        }
      }
    },
    type: {
      type: String,
      enum: ['lab', 'lecture'],
      required: [true, 'Hall type is required'],
    },
    building: {
      type: String,
      enum: ['main', 'new'],
      required: [true, 'Building is required'],
      default: 'main',
    },

    description: {
      type: String,
      default: '',
    },
    availabilitySchedule: {
      type: Object,
      default: {
        monday: { available: true, slots: [] },
        tuesday: { available: true, slots: [] },
        wednesday: { available: true, slots: [] },
        thursday: { available: true, slots: [] },
        friday: { available: true, slots: [] },
        saturday: { available: true, slots: [] },
        sunday: { available: true, slots: [] },
      }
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

// Pre-save hook to validate capacity for halls
hallSchema.pre('save', function(next) {
  if (this.type === 'lecture' && this.capacity > 10) {
    const error = new Error('Lecture halls must have a capacity of maximum 10');
    return next(error);
  }
  if (this.type === 'lab' && this.capacity > 10) {
    const error = new Error('Labs must have a capacity of maximum 10');
    return next(error);
  }
  next();
});

// Pre-update hook to validate capacity for halls
hallSchema.pre('findOneAndUpdate', function(next) {
  const update = this.getUpdate();

  // Check for lecture hall capacity
  if (
    (update.type === 'lecture' && update.capacity && update.capacity > 10) ||
    (update.$set && update.$set.type === 'lecture' && update.$set.capacity && update.$set.capacity > 10)
  ) {
    const error = new Error('Lecture halls must have a capacity of maximum 10');
    return next(error);
  }

  // Check for lab capacity
  if (
    (update.type === 'lab' && update.capacity && update.capacity > 10) ||
    (update.$set && update.$set.type === 'lab' && update.$set.capacity && update.$set.capacity > 10)
  ) {
    const error = new Error('Labs must have a capacity of maximum 10');
    return next(error);
  }

  next();
});

const Hall = mongoose.model('Hall', hallSchema);

module.exports = Hall;

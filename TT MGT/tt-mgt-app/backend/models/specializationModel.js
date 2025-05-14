const mongoose = require('mongoose');

const specializationSchema = mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Specialization code is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    name: {
      type: String,
      required: [true, 'Specialization name is required'],
      trim: true,
    },
    description: {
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

const Specialization = mongoose.model('Specialization', specializationSchema);

module.exports = Specialization;

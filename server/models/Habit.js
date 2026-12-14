const mongoose = require('mongoose');

const HABIT_CATEGORIES = ['Health', 'Fitness', 'Study', 'Personal', 'Other'];
const HABIT_FREQUENCIES = ['daily', 'selected'];

const targetSchema = new mongoose.Schema(
  {
    value: {
      type: Number,
      required: [true, 'Target value is required when setting a target'],
      min: [0.01, 'Target value must be greater than 0'],
    },
    unit: {
      type: String,
      required: [true, 'Target unit is required when setting a target'],
      trim: true,
      maxlength: [40, 'Target unit cannot exceed 40 characters'],
    },
  },
  { _id: false }
);

const habitSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Habit name is required'],
      trim: true,
      minlength: [1, 'Habit name cannot be empty'],
      maxlength: [100, 'Habit name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    category: {
      type: String,
      enum: {
        values: HABIT_CATEGORIES,
        message: `Category must be one of: ${HABIT_CATEGORIES.join(', ')}`,
      },
      default: 'Personal',
    },
    frequency: {
      type: String,
      enum: {
        values: HABIT_FREQUENCIES,
        message: `Frequency must be one of: ${HABIT_FREQUENCIES.join(', ')}`,
      },
      default: 'daily',
    },
    scheduledDays: {
      type: [Number],
      default: [],
      validate: {
        validator(days) {
          if (!Array.isArray(days)) return false;
          const allValidInts = days.every(
            (d) => Number.isInteger(d) && d >= 0 && d <= 6
          );
          if (!allValidInts) return false;
          if (this.frequency === 'selected') {
            return days.length > 0;
          }
          return true;
        },
        message:
          'Selected frequency requires at least one valid weekday number (0 = Sunday through 6 = Saturday)',
      },
    },
    target: {
      type: targetSchema,
      default: undefined,
    },
    isArchived: {
      type: Boolean,
      default: false,
      index: true,
    },
    // Reserved for future multi-user support without breaking single-user mode
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

habitSchema.pre('save', function normalizeScheduledDays(next) {
  if (this.frequency === 'daily') {
    this.scheduledDays = [];
  } else if (Array.isArray(this.scheduledDays)) {
    this.scheduledDays = [...new Set(this.scheduledDays)].sort((a, b) => a - b);
  }
  next();
});

const Habit = mongoose.model('Habit', habitSchema);

module.exports = {
  Habit,
  HABIT_CATEGORIES,
  HABIT_FREQUENCIES,
};

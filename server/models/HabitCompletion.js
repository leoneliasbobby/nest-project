const mongoose = require('mongoose');

const habitCompletionSchema = new mongoose.Schema(
  {
    habit: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Habit',
      required: [true, 'Habit reference is required'],
    },
    date: {
      type: String,
      required: [true, 'Date (YYYY-MM-DD) is required'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'],
      index: true,
    },
    completed: {
      type: Boolean,
      default: true,
    },
    completedAt: {
      type: Date,
      default: Date.now,
    },
    // Reserved for future multi-user support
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

// Prevent duplicate completion records for the same habit and local calendar day
habitCompletionSchema.index({ habit: 1, date: 1 }, { unique: true });

const HabitCompletion = mongoose.model(
  'HabitCompletion',
  habitCompletionSchema
);

module.exports = { HabitCompletion };

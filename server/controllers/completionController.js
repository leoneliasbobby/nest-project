const mongoose = require('mongoose');
const { Habit } = require('../models/Habit');
const { HabitCompletion } = require('../models/HabitCompletion');
const { AppError, asyncHandler } = require('../middleware/errorMiddleware');
const { getTodayDateStr, isValidDateStr } = require('../utils/dateUtils');

const getCompletions = asyncHandler(async (req, res) => {
  const { date, startDate, endDate, habitId } = req.query;
  const filter = {};

  if (habitId) {
    if (!mongoose.Types.ObjectId.isValid(habitId)) {
      throw new AppError(`Invalid habitId: "${habitId}"`, 400);
    }
    filter.habit = habitId;
  }

  if (date) {
    if (!isValidDateStr(date)) {
      throw new AppError('Invalid date parameter. Expected YYYY-MM-DD.', 400);
    }
    filter.date = date;
  } else if (startDate || endDate) {
    if (startDate && !isValidDateStr(startDate)) {
      throw new AppError('Invalid startDate parameter. Expected YYYY-MM-DD.', 400);
    }
    if (endDate && !isValidDateStr(endDate)) {
      throw new AppError('Invalid endDate parameter. Expected YYYY-MM-DD.', 400);
    }
    filter.date = {};
    if (startDate) filter.date.$gte = startDate;
    if (endDate) filter.date.$lte = endDate;
  } else {
    filter.date = getTodayDateStr();
  }

  const completions = await HabitCompletion.find(filter)
    .populate('habit', 'name category frequency scheduledDays target isArchived')
    .sort({ date: -1, completedAt: -1 });

  res.status(200).json({
    success: true,
    count: completions.length,
    completions,
  });
});

const createCompletion = asyncHandler(async (req, res) => {
  const habitId = req.body.habitId || req.body.habit;
  const date = req.body.date || getTodayDateStr();

  if (!habitId || !mongoose.Types.ObjectId.isValid(habitId)) {
    throw new AppError('A valid habitId is required', 400);
  }

  if (!isValidDateStr(date)) {
    throw new AppError('Invalid date. Expected YYYY-MM-DD.', 400);
  }

  const habit = await Habit.findById(habitId);
  if (!habit) {
    throw new AppError('Referenced habit not found', 404);
  }
  if (habit.isArchived) {
    throw new AppError('Cannot record completion for an archived habit', 400);
  }

  const existing = await HabitCompletion.findOne({ habit: habitId, date });
  if (existing) {
    throw new AppError(
      'This habit is already marked complete for the selected date',
      409
    );
  }

  const completion = await HabitCompletion.create({
    habit: habitId,
    date,
    completed: true,
    completedAt: new Date(),
  });

  res.status(201).json({
    success: true,
    message: 'Habit marked as completed',
    completion,
  });
});

const deleteCompletion = asyncHandler(async (req, res) => {
  const completion = await HabitCompletion.findByIdAndDelete(req.params.id);

  if (!completion) {
    throw new AppError('Completion record not found', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Habit completion removed',
    deletedId: req.params.id,
  });
});

module.exports = {
  getCompletions,
  createCompletion,
  deleteCompletion,
};

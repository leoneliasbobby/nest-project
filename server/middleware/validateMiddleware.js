const mongoose = require('mongoose');
const { HABIT_CATEGORIES, HABIT_FREQUENCIES } = require('../models/Habit');
const { AppError } = require('./errorMiddleware');

function validateObjectId(paramName = 'id') {
  return function objectIdValidator(req, res, next) {
    const value = req.params[paramName];
    if (!mongoose.Types.ObjectId.isValid(value)) {
      return next(new AppError(`Invalid ${paramName}: "${value}"`, 400));
    }
    return next();
  };
}

function validateHabitPayload(isUpdate = false) {
  return function habitPayloadValidator(req, res, next) {
    const { name, description, category, frequency, scheduledDays, target } =
      req.body || {};

    if (!isUpdate || name !== undefined) {
      if (typeof name !== 'string' || name.trim().length === 0) {
        return next(new AppError('Habit name is required', 400));
      }
      if (name.trim().length > 100) {
        return next(
          new AppError('Habit name cannot exceed 100 characters', 400)
        );
      }
    }

    if (description !== undefined && typeof description !== 'string') {
      return next(new AppError('Description must be a string', 400));
    }

    if (category !== undefined && !HABIT_CATEGORIES.includes(category)) {
      return next(
        new AppError(
          `Category must be one of: ${HABIT_CATEGORIES.join(', ')}`,
          400
        )
      );
    }

    if (frequency !== undefined && !HABIT_FREQUENCIES.includes(frequency)) {
      return next(
        new AppError(
          `Frequency must be one of: ${HABIT_FREQUENCIES.join(', ')}`,
          400
        )
      );
    }

    if (scheduledDays !== undefined) {
      if (!Array.isArray(scheduledDays)) {
        return next(
          new AppError('scheduledDays must be an array of weekday numbers', 400)
        );
      }
      const validDays = scheduledDays.every(
        (day) => Number.isInteger(day) && day >= 0 && day <= 6
      );
      if (!validDays) {
        return next(
          new AppError(
            'Each scheduled day must be an integer from 0 (Sunday) to 6 (Saturday)',
            400
          )
        );
      }
    }

    if (frequency === 'selected') {
      if (!Array.isArray(scheduledDays) || scheduledDays.length === 0) {
        return next(
          new AppError(
            'Please select at least one day of the week for selected-days frequency',
            400
          )
        );
      }
    }

    if (target !== undefined && target !== null) {
      if (typeof target !== 'object' || Array.isArray(target)) {
        return next(new AppError('Target must be an object with value and unit', 400));
      }
      const numericValue = Number(target.value);
      if (!Number.isFinite(numericValue) || numericValue <= 0) {
        return next(
          new AppError('Target value must be a positive number', 400)
        );
      }
      if (typeof target.unit !== 'string' || target.unit.trim().length === 0) {
        return next(new AppError('Target unit is required when setting a target', 400));
      }
    }

    return next();
  };
}

module.exports = {
  validateObjectId,
  validateHabitPayload,
};

const { Habit } = require('../models/Habit');
const { HabitCompletion } = require('../models/HabitCompletion');
const { AppError, asyncHandler } = require('../middleware/errorMiddleware');
const { getTodayDateStr, isValidDateStr } = require('../utils/dateUtils');
const {
  calculateHabitStreaks,
  isHabitScheduledOnDate,
} = require('../utils/streakUtils');

function resolveReferenceDate(rawDate) {
  if (!rawDate) return getTodayDateStr();
  if (!isValidDateStr(rawDate)) {
    throw new AppError('Invalid date query parameter. Expected YYYY-MM-DD.', 400);
  }
  return rawDate;
}

function enrichHabitWithStats(habitDoc, completions, referenceDate) {
  const habit = habitDoc.toObject ? habitDoc.toObject() : habitDoc;
  const completedDatesSet = new Set();
  let todayCompletionId = null;

  for (const record of completions) {
    if (record.completed) {
      completedDatesSet.add(record.date);
      if (record.date === referenceDate) {
        todayCompletionId = record._id;
      }
    }
  }

  const { currentStreak, longestStreak } = calculateHabitStreaks(
    habit,
    completedDatesSet,
    referenceDate
  );

  return {
    ...habit,
    isScheduledToday: isHabitScheduledOnDate(habit, referenceDate),
    completedToday: Boolean(todayCompletionId),
    todayCompletionId,
    currentStreak,
    longestStreak,
    totalCompletions: completedDatesSet.size,
  };
}

const getHabits = asyncHandler(async (req, res) => {
  const referenceDate = resolveReferenceDate(req.query.date);
  const { includeArchived, archivedOnly, category } = req.query;

  const filter = {};
  if (archivedOnly === 'true') {
    filter.isArchived = true;
  } else if (includeArchived !== 'true') {
    filter.isArchived = false;
  }

  if (category && category !== 'All') {
    filter.category = category;
  }

  const habits = await Habit.find(filter).sort({ createdAt: -1 });
  const habitIds = habits.map((h) => h._id);

  const completions =
    habitIds.length > 0
      ? await HabitCompletion.find({
          habit: { $in: habitIds },
          completed: true,
        }).select('habit date completed')
      : [];

  const completionsByHabit = new Map();
  for (const c of completions) {
    const key = String(c.habit);
    if (!completionsByHabit.has(key)) {
      completionsByHabit.set(key, []);
    }
    completionsByHabit.get(key).push(c);
  }

  const enrichedHabits = habits.map((habit) =>
    enrichHabitWithStats(
      habit,
      completionsByHabit.get(String(habit._id)) || [],
      referenceDate
    )
  );

  res.status(200).json({
    success: true,
    date: referenceDate,
    count: enrichedHabits.length,
    habits: enrichedHabits,
  });
});

const getHabitById = asyncHandler(async (req, res) => {
  const referenceDate = resolveReferenceDate(req.query.date);
  const habit = await Habit.findById(req.params.id);

  if (!habit) {
    throw new AppError('Habit not found', 404);
  }

  const completions = await HabitCompletion.find({
    habit: habit._id,
    completed: true,
  })
    .sort({ date: -1 })
    .select('date completed completedAt');

  const enriched = enrichHabitWithStats(habit, completions, referenceDate);

  res.status(200).json({
    success: true,
    habit: enriched,
    completions,
  });
});

const createHabit = asyncHandler(async (req, res) => {
  const { name, description, category, frequency, scheduledDays, target } =
    req.body;

  const habitData = {
    name: name.trim(),
    description: typeof description === 'string' ? description.trim() : '',
    category: category || 'Personal',
    frequency: frequency || 'daily',
    scheduledDays: frequency === 'selected' ? scheduledDays : [],
  };

  if (target && target.value !== undefined && target.unit) {
    habitData.target = {
      value: Number(target.value),
      unit: target.unit.trim(),
    };
  }

  const habit = await Habit.create(habitData);
  const today = getTodayDateStr();
  const enriched = enrichHabitWithStats(habit, [], today);

  res.status(201).json({
    success: true,
    message: 'Habit created successfully',
    habit: enriched,
  });
});

const updateHabit = asyncHandler(async (req, res) => {
  const habit = await Habit.findById(req.params.id);

  if (!habit) {
    throw new AppError('Habit not found', 404);
  }

  const {
    name,
    description,
    category,
    frequency,
    scheduledDays,
    target,
    isArchived,
  } = req.body;

  if (name !== undefined) habit.name = name.trim();
  if (description !== undefined) habit.description = description.trim();
  if (category !== undefined) habit.category = category;
  if (frequency !== undefined) habit.frequency = frequency;

  if (habit.frequency === 'daily') {
    habit.scheduledDays = [];
  } else if (scheduledDays !== undefined) {
    habit.scheduledDays = scheduledDays;
  } else if (!habit.scheduledDays || habit.scheduledDays.length === 0) {
    throw new AppError(
      'Selected frequency requires at least one scheduled weekday',
      400
    );
  }

  if (target === null) {
    habit.target = undefined;
  } else if (target !== undefined) {
    habit.target = {
      value: Number(target.value),
      unit: target.unit.trim(),
    };
  }

  if (typeof isArchived === 'boolean') {
    habit.isArchived = isArchived;
  }

  await habit.save();

  const completions = await HabitCompletion.find({
    habit: habit._id,
    completed: true,
  }).select('habit date completed');

  const referenceDate = resolveReferenceDate(req.query.date);
  const enriched = enrichHabitWithStats(habit, completions, referenceDate);

  res.status(200).json({
    success: true,
    message: 'Habit updated successfully',
    habit: enriched,
  });
});

const deleteHabit = asyncHandler(async (req, res) => {
  const habit = await Habit.findById(req.params.id);

  if (!habit) {
    throw new AppError('Habit not found', 404);
  }

  await HabitCompletion.deleteMany({ habit: habit._id });
  await habit.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Habit deleted successfully',
    deletedId: req.params.id,
  });
});

module.exports = {
  getHabits,
  getHabitById,
  createHabit,
  updateHabit,
  deleteHabit,
};

const { Habit } = require('../models/Habit');
const { HabitCompletion } = require('../models/HabitCompletion');
const { AppError, asyncHandler } = require('../middleware/errorMiddleware');
const {
  addDays,
  dateObjectToDateStr,
  getDateRange,
  getMonthBounds,
  getTodayDateStr,
  getWeekday,
  isValidDateStr,
} = require('../utils/dateUtils');
const {
  calculateHabitStreaks,
  isHabitScheduledOnDate,
} = require('../utils/streakUtils');

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function wasHabitActiveOnDate(habit, dateStr) {
  const createdStr = dateObjectToDateStr(habit.createdAt);
  return createdStr <= dateStr;
}

const getProgressSummary = asyncHandler(async (req, res) => {
  const referenceDate = req.query.date || getTodayDateStr();
  if (!isValidDateStr(referenceDate)) {
    throw new AppError('Invalid date parameter. Expected YYYY-MM-DD.', 400);
  }

  let monthAnchorDate = referenceDate;
  if (req.query.month) {
    if (!/^\d{4}-\d{2}$/.test(req.query.month)) {
      throw new AppError('Invalid month parameter. Expected YYYY-MM.', 400);
    }
    const candidate = `${req.query.month}-01`;
    if (!isValidDateStr(candidate)) {
      throw new AppError('Invalid month parameter. Expected YYYY-MM.', 400);
    }
    monthAnchorDate = candidate;
  }

  const habits = await Habit.find({ isArchived: false }).sort({ createdAt: -1 });
  const habitIds = habits.map((h) => h._id);

  const completions =
    habitIds.length > 0
      ? await HabitCompletion.find({
          habit: { $in: habitIds },
          completed: true,
        }).select('habit date completedAt')
      : [];

  const completedDatesByHabit = new Map();
  for (const c of completions) {
    const key = String(c.habit);
    if (!completedDatesByHabit.has(key)) {
      completedDatesByHabit.set(key, new Set());
    }
    completedDatesByHabit.get(key).add(c.date);
  }

  // Per-habit summaries & streaks
  let bestCurrentStreak = 0;
  let bestLongestStreak = 0;

  const last30Start = addDays(referenceDate, -29);
  const last30Dates = getDateRange(last30Start, referenceDate);

  const habitSummaries = habits.map((habit) => {
    const completedSet = completedDatesByHabit.get(String(habit._id)) || new Set();
    const { currentStreak, longestStreak } = calculateHabitStreaks(
      habit,
      completedSet,
      referenceDate
    );

    if (currentStreak > bestCurrentStreak) bestCurrentStreak = currentStreak;
    if (longestStreak > bestLongestStreak) bestLongestStreak = longestStreak;

    let scheduledLast30Days = 0;
    let completedLast30Days = 0;

    for (const d of last30Dates) {
      const hasCompletion = completedSet.has(d);
      if (
        (wasHabitActiveOnDate(habit, d) || hasCompletion) &&
        isHabitScheduledOnDate(habit, d)
      ) {
        scheduledLast30Days += 1;
        if (hasCompletion) completedLast30Days += 1;
      }
    }

    const completionRate30Days =
      scheduledLast30Days > 0
        ? Math.round((completedLast30Days / scheduledLast30Days) * 100)
        : 0;

    return {
      _id: habit._id,
      name: habit.name,
      category: habit.category,
      frequency: habit.frequency,
      scheduledDays: habit.scheduledDays,
      target: habit.target,
      currentStreak,
      longestStreak,
      totalCompletions: completedSet.size,
      scheduledLast30Days,
      completedLast30Days,
      completionRate30Days,
      completedDates: Array.from(completedSet).sort(),
    };
  });

  // Helper to evaluate daily aggregate across active habits
  function evaluateDay(dateStr) {
    let scheduledCount = 0;
    let completedCount = 0;

    for (const habit of habits) {
      const completedSet = completedDatesByHabit.get(String(habit._id)) || new Set();
      const hasCompletion = completedSet.has(dateStr);
      const isScheduled = isHabitScheduledOnDate(habit, dateStr);
      const activeOnDay = wasHabitActiveOnDate(habit, dateStr) || hasCompletion;

      if (dateStr === referenceDate) {
        if (isScheduled) {
          scheduledCount += 1;
          if (hasCompletion) completedCount += 1;
        }
      } else if (activeOnDay && isScheduled) {
        scheduledCount += 1;
        if (hasCompletion) completedCount += 1;
      }
    }

    const percentage =
      scheduledCount > 0 ? Math.round((completedCount / scheduledCount) * 100) : 0;

    return {
      date: dateStr,
      weekday: getWeekday(dateStr),
      dayLabel: WEEKDAY_SHORT[getWeekday(dateStr)],
      scheduledCount,
      completedCount,
      missedCount: Math.max(0, scheduledCount - completedCount),
      percentage,
    };
  }

  // Today's overview
  const todayStats = evaluateDay(referenceDate);
  const completedAnyToday = habits.reduce((acc, h) => {
    const set = completedDatesByHabit.get(String(h._id));
    return acc + (set && set.has(referenceDate) ? 1 : 0);
  }, 0);

  // Weekly breakdown (last 7 days ending on referenceDate)
  const weekStart = addDays(referenceDate, -6);
  const weekDates = getDateRange(weekStart, referenceDate);
  const weeklyDays = weekDates.map(evaluateDay);
  const weeklyScheduled = weeklyDays.reduce((sum, d) => sum + d.scheduledCount, 0);
  const weeklyCompleted = weeklyDays.reduce((sum, d) => sum + d.completedCount, 0);

  // Monthly breakdown (calendar month of monthAnchorDate)
  const { start: monthStart, end: monthEnd } = getMonthBounds(monthAnchorDate);
  const monthDates = getDateRange(monthStart, monthEnd);
  const monthlyDays = monthDates.map((d) => {
    if (d > referenceDate) {
      return {
        date: d,
        weekday: getWeekday(d),
        dayLabel: WEEKDAY_SHORT[getWeekday(d)],
        scheduledCount: 0,
        completedCount: 0,
        missedCount: 0,
        percentage: 0,
        isFuture: true,
      };
    }
    return {
      ...evaluateDay(d),
      isFuture: false,
    };
  });

  const pastMonthDays = monthlyDays.filter((d) => !d.isFuture);
  const monthlyScheduled = pastMonthDays.reduce(
    (sum, d) => sum + d.scheduledCount,
    0
  );
  const monthlyCompleted = pastMonthDays.reduce(
    (sum, d) => sum + d.completedCount,
    0
  );

  res.status(200).json({
    success: true,
    date: referenceDate,
    today: {
      date: referenceDate,
      totalActiveHabits: habits.length,
      scheduledTodayCount: todayStats.scheduledCount,
      completedTodayCount: todayStats.completedCount,
      completedAnyTodayCount: completedAnyToday,
      completionPercentage: todayStats.percentage,
      bestCurrentStreak,
      bestLongestStreak,
    },
    weekly: {
      startDate: weekStart,
      endDate: referenceDate,
      totalScheduled: weeklyScheduled,
      totalCompleted: weeklyCompleted,
      completionRate:
        weeklyScheduled > 0
          ? Math.round((weeklyCompleted / weeklyScheduled) * 100)
          : 0,
      days: weeklyDays,
    },
    monthly: {
      month: monthStart.slice(0, 7),
      startDate: monthStart,
      endDate: monthEnd,
      totalScheduled: monthlyScheduled,
      totalCompleted: monthlyCompleted,
      completionRate:
        monthlyScheduled > 0
          ? Math.round((monthlyCompleted / monthlyScheduled) * 100)
          : 0,
      days: monthlyDays,
    },
    habits: habitSummaries,
  });
});

const exportProgressData = asyncHandler(async (req, res) => {
  const habits = await Habit.find({}).sort({ createdAt: 1 }).lean();
  const completions = await HabitCompletion.find({}).sort({ date: 1 }).lean();

  res.status(200).json({
    success: true,
    exportedAt: new Date().toISOString(),
    habits,
    completions,
  });
});

module.exports = {
  getProgressSummary,
  exportProgressData,
};

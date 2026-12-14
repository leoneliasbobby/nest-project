const {
  addDays,
  dateObjectToDateStr,
  getWeekday,
} = require('./dateUtils');

function isHabitScheduledOnDate(habit, dateStr) {
  if (!habit) return false;
  if (habit.frequency === 'daily') return true;
  if (habit.frequency === 'selected') {
    const weekday = getWeekday(dateStr);
    return Array.isArray(habit.scheduledDays) && habit.scheduledDays.includes(weekday);
  }
  return false;
}

/**
 * Calculates currentStreak and longestStreak for a habit up to referenceDateStr.
 * - Only scheduled days affect streaks.
 * - Unscheduled days neither increment nor break a streak.
 * - If referenceDateStr (today) is scheduled and not yet completed, currentStreak
 *   reflects consecutive scheduled completions ending on the previous scheduled day.
 */
function calculateHabitStreaks(habit, completedDatesSet, referenceDateStr) {
  const completedDates = Array.from(completedDatesSet || []).filter(
    (d) => d <= referenceDateStr
  );

  let startDate = habit.createdAt
    ? dateObjectToDateStr(habit.createdAt)
    : referenceDateStr;

  if (completedDates.length > 0) {
    completedDates.sort();
    if (completedDates[0] < startDate) {
      startDate = completedDates[0];
    }
  }

  if (startDate > referenceDateStr) {
    startDate = referenceDateStr;
  }

  let runningStreak = 0;
  let longestStreak = 0;
  let cursor = startDate;

  while (cursor <= referenceDateStr) {
    if (isHabitScheduledOnDate(habit, cursor)) {
      if (completedDatesSet.has(cursor)) {
        runningStreak += 1;
        if (runningStreak > longestStreak) {
          longestStreak = runningStreak;
        }
      } else if (cursor < referenceDateStr) {
        runningStreak = 0;
      }
    }
    cursor = addDays(cursor, 1);
  }

  return {
    currentStreak: runningStreak,
    longestStreak,
  };
}

module.exports = {
  isHabitScheduledOnDate,
  calculateHabitStreaks,
};

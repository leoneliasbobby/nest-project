import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  formatMonthTitle,
  shiftMonthStr,
  WEEKDAY_OPTIONS,
} from '../utils/dateUtils';

function isHabitScheduledForWeekday(habit, weekday) {
  if (!habit) return false;
  if (habit.frequency === 'daily') return true;
  return Array.isArray(habit.scheduledDays) && habit.scheduledDays.includes(weekday);
}

export default function CalendarHeatmap({
  monthly,
  habits = [],
  selectedHabitId,
  onSelectHabit,
  selectedMonth,
  onChangeMonth,
  weekStartsOn = 1,
  todayDate,
}) {
  const days = monthly?.days || [];
  const selectedHabit =
    selectedHabitId !== 'all'
      ? habits.find((h) => h._id === selectedHabitId)
      : null;

  const weekdayHeaders =
    weekStartsOn === 1
      ? [...WEEKDAY_OPTIONS.slice(1), WEEKDAY_OPTIONS[0]]
      : WEEKDAY_OPTIONS;

  // Compute leading empty cells for the 1st of the month
  const firstDayWeekday = days.length > 0 ? days[0].weekday : 0;
  const leadingBlanks = (firstDayWeekday - weekStartsOn + 7) % 7;

  const completedSet = selectedHabit
    ? new Set(selectedHabit.completedDates || [])
    : null;

  function getCellInfo(day) {
    if (day.isFuture) {
      return {
        tone: 'future',
        label: `${day.date}: Upcoming`,
      };
    }

    if (selectedHabit) {
      const done = completedSet.has(day.date);
      const scheduled = isHabitScheduledForWeekday(selectedHabit, day.weekday);
      if (done) {
        return {
          tone: 'level-4',
          label: `${day.date}: Completed`,
        };
      }
      if (scheduled) {
        return {
          tone: 'missed',
          label: `${day.date}: Missed scheduled day`,
        };
      }
      return {
        tone: 'unscheduled',
        label: `${day.date}: Not scheduled`,
      };
    }

    if (day.scheduledCount === 0) {
      return {
        tone: 'unscheduled',
        label: `${day.date}: No habits scheduled`,
      };
    }

    if (day.completedCount === 0) {
      return {
        tone: 'missed',
        label: `${day.date}: 0 of ${day.scheduledCount} completed`,
      };
    }

    if (day.percentage === 100) {
      return {
        tone: 'level-4',
        label: `${day.date}: ${day.completedCount}/${day.scheduledCount} (100%)`,
      };
    }
    if (day.percentage >= 60) {
      return {
        tone: 'level-3',
        label: `${day.date}: ${day.completedCount}/${day.scheduledCount} (${day.percentage}%)`,
      };
    }
    return {
      tone: 'level-2',
      label: `${day.date}: ${day.completedCount}/${day.scheduledCount} (${day.percentage}%)`,
    };
  }

  return (
    <div className="calendar-heatmap-card">
      <div className="calendar-controls">
        <div className="month-nav">
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={() => onChangeMonth(shiftMonthStr(selectedMonth, -1))}
            aria-label="Previous month"
          >
            <ChevronLeft size={18} />
          </button>
          <h3 className="month-title">{formatMonthTitle(selectedMonth)}</h3>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={() => onChangeMonth(shiftMonthStr(selectedMonth, 1))}
            aria-label="Next month"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="calendar-filter">
          <label htmlFor="heatmap-habit-filter" className="sr-only">
            Filter calendar by habit
          </label>
          <select
            id="heatmap-habit-filter"
            value={selectedHabitId}
            onChange={(e) => onSelectHabit(e.target.value)}
          >
            <option value="all">All Active Habits</option>
            {habits.map((h) => (
              <option key={h._id} value={h._id}>
                {h.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="calendar-grid-header">
        {weekdayHeaders.map((w) => (
          <div key={w.value} className="calendar-weekday">
            {w.short}
          </div>
        ))}
      </div>

      <div className="calendar-grid">
        {Array.from({ length: leadingBlanks }).map((_, idx) => (
          <div key={`blank-${idx}`} className="calendar-cell is-blank" />
        ))}

        {days.map((day) => {
          const dayNum = Number(day.date.slice(-2));
          const info = getCellInfo(day);
          const isToday = day.date === todayDate;

          return (
            <div
              key={day.date}
              className={`calendar-cell tone-${info.tone} ${
                isToday ? 'is-today' : ''
              }`}
              title={info.label}
              aria-label={info.label}
            >
              <span className="cell-day-num">{dayNum}</span>
              {!day.isFuture && !selectedHabit && day.scheduledCount > 0 && (
                <span className="cell-ratio">
                  {day.completedCount}/{day.scheduledCount}
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div className="calendar-legend" aria-label="Calendar legend">
        <span className="legend-item">
          <span className="legend-swatch tone-level-4" />
          Completed
        </span>
        <span className="legend-item">
          <span className="legend-swatch tone-level-2" />
          Partial
        </span>
        <span className="legend-item">
          <span className="legend-swatch tone-missed" />
          Missed
        </span>
        <span className="legend-item">
          <span className="legend-swatch tone-unscheduled" />
          Not scheduled
        </span>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Award, CalendarDays, Flame, TrendingUp } from 'lucide-react';
import CalendarHeatmap from '../components/CalendarHeatmap';
import StatCard from '../components/StatCard';
import WeeklyTrendChart from '../components/WeeklyTrendChart';
import { formatFrequencyLabel } from '../utils/dateUtils';

export default function ProgressPage({
  todayDate,
  selectedMonth,
  progressSummary,
  weekStartsOn,
  onChangeMonth,
}) {
  const [calendarHabitId, setCalendarHabitId] = useState('all');

  const weekly = progressSummary?.weekly;
  const monthly = progressSummary?.monthly;
  const habitSummaries = progressSummary?.habits || [];
  const todayStats = progressSummary?.today;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Analytics &amp; Consistency</p>
          <h1>Progress &amp; History</h1>
        </div>
      </div>

      <section className="stats-grid" aria-label="Progress summary">
        <StatCard
          label="Weekly Completion"
          value={`${weekly?.completionRate ?? 0}%`}
          progress={weekly?.completionRate ?? 0}
          subtext={`${weekly?.totalCompleted ?? 0} of ${weekly?.totalScheduled ?? 0} scheduled (last 7 days)`}
          icon={TrendingUp}
          accent="primary"
        />
        <StatCard
          label="Monthly Completion"
          value={`${monthly?.completionRate ?? 0}%`}
          progress={monthly?.completionRate ?? 0}
          subtext={`${monthly?.totalCompleted ?? 0} of ${monthly?.totalScheduled ?? 0} scheduled this month`}
          icon={CalendarDays}
          accent="info"
        />
        <StatCard
          label="Best Active Streak"
          value={`${todayStats?.bestCurrentStreak ?? 0} days`}
          subtext="Across all active habits"
          icon={Flame}
          accent="warning"
        />
        <StatCard
          label="All-Time Best Streak"
          value={`${todayStats?.bestLongestStreak ?? 0} days`}
          subtext="Longest consecutive scheduled run"
          icon={Award}
          accent="success"
        />
      </section>

      <div className="progress-two-col">
        <section className="panel" aria-labelledby="weekly-trend-heading">
          <div className="panel-header">
            <div>
              <h2 id="weekly-trend-heading">Last 7 Days</h2>
              <p className="muted-text">Daily scheduled completion rate</p>
            </div>
          </div>
          <WeeklyTrendChart days={weekly?.days || []} />
        </section>

        <section className="panel" aria-labelledby="monthly-calendar-heading">
          <div className="panel-header">
            <div>
              <h2 id="monthly-calendar-heading">Completion Calendar</h2>
              <p className="muted-text">
                Completed vs missed scheduled days
              </p>
            </div>
          </div>
          <CalendarHeatmap
            monthly={monthly}
            habits={habitSummaries}
            selectedHabitId={calendarHabitId}
            onSelectHabit={setCalendarHabitId}
            selectedMonth={selectedMonth}
            onChangeMonth={onChangeMonth}
            weekStartsOn={weekStartsOn}
            todayDate={todayDate}
          />
        </section>
      </div>

      <section className="panel" aria-labelledby="habit-breakdown-heading">
        <div className="panel-header">
          <div>
            <h2 id="habit-breakdown-heading">Habit-Wise History</h2>
            <p className="muted-text">
              Streaks and 30-day consistency per active habit
            </p>
          </div>
        </div>

        {habitSummaries.length === 0 ? (
          <p className="muted-text">
            Add habits and log completions to view habit-wise history.
          </p>
        ) : (
          <div className="table-scroll">
            <table className="history-table">
              <thead>
                <tr>
                  <th>Habit</th>
                  <th>Schedule</th>
                  <th>Current Streak</th>
                  <th>Longest Streak</th>
                  <th>Total Done</th>
                  <th>30-Day Rate</th>
                </tr>
              </thead>
              <tbody>
                {habitSummaries.map((h) => (
                  <tr key={h._id}>
                    <td>
                      <div className="table-habit-name">{h.name}</div>
                      <span className="table-habit-cat">{h.category}</span>
                    </td>
                    <td>{formatFrequencyLabel(h)}</td>
                    <td>
                      <span className="streak-pill">
                        {h.currentStreak} {h.currentStreak === 1 ? 'day' : 'days'}
                      </span>
                    </td>
                    <td>
                      {h.longestStreak} {h.longestStreak === 1 ? 'day' : 'days'}
                    </td>
                    <td>{h.totalCompletions}</td>
                    <td>
                      <div className="rate-cell">
                        <div className="rate-bar">
                          <div
                            className="rate-fill"
                            style={{ width: `${h.completionRate30Days}%` }}
                          />
                        </div>
                        <span>{h.completionRate30Days}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

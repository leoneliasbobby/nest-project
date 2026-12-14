import { CheckCircle2, Flame, Layers, Plus, Sparkles, Trophy } from 'lucide-react';
import HabitCard from '../components/HabitCard';
import StatCard from '../components/StatCard';
import { formatDisplayDate } from '../utils/dateUtils';

export default function DashboardPage({
  todayDate,
  habits,
  progressSummary,
  showUnscheduled,
  busyHabitId,
  onToggleCompletion,
  onOpenNewHabit,
  onNavigate,
}) {
  const todayStats = progressSummary?.today;

  const scheduledHabits = habits.filter((h) => h.isScheduledToday);
  const unscheduledHabits = habits.filter((h) => !h.isScheduledToday);
  const displayedHabits = showUnscheduled ? habits : scheduledHabits;

  const totalActive = todayStats?.totalActiveHabits ?? habits.length;
  const scheduledTodayCount =
    todayStats?.scheduledTodayCount ?? scheduledHabits.length;
  const completedTodayCount =
    todayStats?.completedTodayCount ??
    scheduledHabits.filter((h) => h.completedToday).length;
  const completionPct =
    todayStats?.completionPercentage ??
    (scheduledTodayCount > 0
      ? Math.round((completedTodayCount / scheduledTodayCount) * 100)
      : 0);
  const bestCurrentStreak = todayStats?.bestCurrentStreak ?? 0;
  const bestLongestStreak = todayStats?.bestLongestStreak ?? 0;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <p className="eyebrow">{formatDisplayDate(todayDate)}</p>
          <h1>Today&apos;s Dashboard</h1>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={onOpenNewHabit}
        >
          <Plus size={18} aria-hidden="true" />
          <span>Add Habit</span>
        </button>
      </div>

      <section className="stats-grid" aria-label="Today's summary">
        <StatCard
          label="Active Habits"
          value={totalActive}
          subtext={`${scheduledTodayCount} scheduled for today`}
          icon={Layers}
          accent="primary"
        />
        <StatCard
          label="Completed Today"
          value={`${completedTodayCount} / ${scheduledTodayCount}`}
          subtext={
            scheduledTodayCount > 0 && completedTodayCount === scheduledTodayCount
              ? 'All scheduled habits complete!'
              : `${Math.max(0, scheduledTodayCount - completedTodayCount)} remaining today`
          }
          icon={CheckCircle2}
          accent="success"
        />
        <StatCard
          label="Completion Rate"
          value={`${completionPct}%`}
          progress={completionPct}
          subtext="Today's scheduled progress"
          icon={Sparkles}
          accent="info"
        />
        <StatCard
          label="Current Best Streak"
          value={`${bestCurrentStreak} ${bestCurrentStreak === 1 ? 'day' : 'days'}`}
          subtext={`All-time best: ${bestLongestStreak} ${bestLongestStreak === 1 ? 'day' : 'days'}`}
          icon={bestCurrentStreak > 0 ? Flame : Trophy}
          accent="warning"
        />
      </section>

      <section className="section-block" aria-labelledby="today-habits-heading">
        <div className="section-header">
          <div>
            <h2 id="today-habits-heading">Today&apos;s Habits</h2>
            <p className="muted-text">
              {showUnscheduled
                ? 'Showing all active habits (including unscheduled today).'
                : 'Showing habits scheduled for today.'}
            </p>
          </div>
          {habits.length > 0 && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate('habits')}
            >
              Manage all habits
            </button>
          )}
        </div>

        {habits.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon" aria-hidden="true">
              <Sparkles size={28} />
            </div>
            <h3>Start building your daily routine</h3>
            <p>
              You haven&apos;t added any habits yet. Create your first habit to
              track completions and build streaks.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={onOpenNewHabit}
            >
              <Plus size={18} aria-hidden="true" />
              <span>Create Your First Habit</span>
            </button>
          </div>
        ) : displayedHabits.length === 0 ? (
          <div className="empty-state">
            <h3>Rest day!</h3>
            <p>
              None of your {habits.length} active{' '}
              {habits.length === 1 ? 'habit is' : 'habits are'} scheduled for
              today.
            </p>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => onNavigate('habits')}
            >
              View all habits
            </button>
          </div>
        ) : (
          <div className="habit-list">
            {displayedHabits.map((habit) => (
              <HabitCard
                key={habit._id}
                habit={habit}
                busy={busyHabitId === habit._id}
                onToggleComplete={onToggleCompletion}
              />
            ))}
          </div>
        )}

        {!showUnscheduled && unscheduledHabits.length > 0 && (
          <p className="unscheduled-note">
            {unscheduledHabits.length} unscheduled{' '}
            {unscheduledHabits.length === 1 ? 'habit is' : 'habits are'} hidden
            today. You can view them in My Habits or enable them in Settings.
          </p>
        )}
      </section>
    </div>
  );
}

import {
  Archive,
  Calendar,
  Check,
  Edit2,
  Flame,
  RotateCcw,
  Target,
  Trash2,
  Trophy,
} from 'lucide-react';
import { formatFrequencyLabel } from '../utils/dateUtils';

const CATEGORY_CLASS_MAP = {
  Health: 'cat-health',
  Fitness: 'cat-fitness',
  Study: 'cat-study',
  Personal: 'cat-personal',
  Other: 'cat-other',
};

export default function HabitCard({
  habit,
  onToggleComplete,
  onEdit,
  onDelete,
  onToggleArchive,
  busy = false,
  showManagementActions = false,
}) {
  const isCompleted = Boolean(habit.completedToday);
  const categoryClass = CATEGORY_CLASS_MAP[habit.category] || 'cat-other';

  return (
    <article
      className={`habit-card ${isCompleted ? 'is-completed' : ''} ${
        !habit.isScheduledToday ? 'is-unscheduled' : ''
      }`}
    >
      <div className="habit-card-main">
        <button
          type="button"
          className={`complete-toggle ${isCompleted ? 'checked' : ''}`}
          onClick={() => onToggleComplete(habit)}
          disabled={busy || habit.isArchived}
          aria-pressed={isCompleted}
          aria-label={
            isCompleted
              ? `Undo completion for ${habit.name}`
              : `Mark ${habit.name} as completed today`
          }
          title={isCompleted ? 'Click to undo completion' : 'Mark complete'}
        >
          {isCompleted ? (
            <Check size={18} strokeWidth={2.8} aria-hidden="true" />
          ) : (
            <span className="circle-indicator" aria-hidden="true" />
          )}
        </button>

        <div className="habit-content">
          <div className="habit-title-row">
            <h3 className="habit-title">{habit.name}</h3>
            <span className={`category-badge ${categoryClass}`}>
              {habit.category}
            </span>
            {!habit.isScheduledToday && !habit.isArchived && (
              <span className="status-pill muted">Not scheduled today</span>
            )}
            <span
              className={`status-pill ${
                isCompleted ? 'completed' : 'pending'
              }`}
            >
              {isCompleted ? 'Completed' : 'Not completed'}
            </span>
          </div>

          {habit.description && (
            <p className="habit-description">{habit.description}</p>
          )}

          <div className="habit-meta">
            <span className="meta-item">
              <Calendar size={14} aria-hidden="true" />
              <span>{formatFrequencyLabel(habit)}</span>
            </span>

            {habit.target?.value && habit.target?.unit && (
              <span className="meta-item">
                <Target size={14} aria-hidden="true" />
                <span>
                  {habit.target.value} {habit.target.unit}
                </span>
              </span>
            )}

            <span className="meta-item streak-current">
              <Flame size={14} aria-hidden="true" />
              <span>
                {habit.currentStreak || 0}{' '}
                {habit.currentStreak === 1 ? 'day' : 'days'} streak
              </span>
            </span>

            <span className="meta-item streak-best">
              <Trophy size={14} aria-hidden="true" />
              <span>Best: {habit.longestStreak || 0}</span>
            </span>
          </div>
        </div>
      </div>

      <div className="habit-card-actions">
        <button
          type="button"
          className={`btn btn-sm ${
            isCompleted ? 'btn-outline-undo' : 'btn-success-soft'
          }`}
          onClick={() => onToggleComplete(habit)}
          disabled={busy || habit.isArchived}
        >
          {busy ? (
            'Saving...'
          ) : isCompleted ? (
            <>
              <RotateCcw size={14} aria-hidden="true" />
              <span>Undo</span>
            </>
          ) : (
            <>
              <Check size={14} aria-hidden="true" />
              <span>Complete</span>
            </>
          )}
        </button>

        {showManagementActions && (
          <div className="manage-btn-group">
            {onEdit && (
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                onClick={() => onEdit(habit)}
                disabled={busy}
                aria-label={`Edit ${habit.name}`}
                title="Edit habit"
              >
                <Edit2 size={16} aria-hidden="true" />
              </button>
            )}
            {onToggleArchive && (
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                onClick={() => onToggleArchive(habit)}
                disabled={busy}
                aria-label={
                  habit.isArchived
                    ? `Restore ${habit.name}`
                    : `Archive ${habit.name}`
                }
                title={habit.isArchived ? 'Restore habit' : 'Archive habit'}
              >
                <Archive size={16} aria-hidden="true" />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                className="btn btn-ghost btn-icon danger"
                onClick={() => onDelete(habit)}
                disabled={busy}
                aria-label={`Delete ${habit.name}`}
                title="Delete habit"
              >
                <Trash2 size={16} aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

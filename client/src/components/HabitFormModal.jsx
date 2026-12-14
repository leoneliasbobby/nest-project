import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { HABIT_CATEGORIES, WEEKDAY_OPTIONS } from '../utils/dateUtils';

const INITIAL_FORM = {
  name: '',
  description: '',
  category: 'Health',
  frequency: 'daily',
  scheduledDays: [1, 2, 3, 4, 5],
  hasTarget: false,
  targetValue: '',
  targetUnit: '',
};

export default function HabitFormModal({
  isOpen,
  initialHabit,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isEditing = Boolean(initialHabit);

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    setServerError('');

    if (initialHabit) {
      setForm({
        name: initialHabit.name || '',
        description: initialHabit.description || '',
        category: initialHabit.category || 'Personal',
        frequency: initialHabit.frequency || 'daily',
        scheduledDays:
          initialHabit.scheduledDays?.length > 0
            ? initialHabit.scheduledDays
            : [1, 2, 3, 4, 5],
        hasTarget: Boolean(initialHabit.target?.value),
        targetValue: initialHabit.target?.value
          ? String(initialHabit.target.value)
          : '',
        targetUnit: initialHabit.target?.unit || '',
      });
    } else {
      setForm(INITIAL_FORM);
    }
  }, [initialHabit, isOpen]);

  if (!isOpen) return null;

  function toggleWeekday(dayValue) {
    setForm((prev) => {
      const exists = prev.scheduledDays.includes(dayValue);
      const nextDays = exists
        ? prev.scheduledDays.filter((d) => d !== dayValue)
        : [...prev.scheduledDays, dayValue].sort((a, b) => a - b);
      return { ...prev, scheduledDays: nextDays };
    });
    setErrors((prev) => ({ ...prev, scheduledDays: undefined }));
  }

  function validateForm() {
    const nextErrors = {};
    if (!form.name.trim()) {
      nextErrors.name = 'Please enter a habit name.';
    } else if (form.name.trim().length > 100) {
      nextErrors.name = 'Habit name cannot exceed 100 characters.';
    }

    if (form.frequency === 'selected' && form.scheduledDays.length === 0) {
      nextErrors.scheduledDays = 'Select at least one day of the week.';
    }

    if (form.hasTarget) {
      const numVal = Number(form.targetValue);
      if (!form.targetValue || !Number.isFinite(numVal) || numVal <= 0) {
        nextErrors.targetValue = 'Enter a target value greater than 0.';
      }
      if (!form.targetUnit.trim()) {
        nextErrors.targetUnit = 'Enter a unit (e.g., litres, minutes, pages).';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');
    if (!validateForm()) return;

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      category: form.category,
      frequency: form.frequency,
      scheduledDays: form.frequency === 'selected' ? form.scheduledDays : [],
      target: form.hasTarget
        ? {
            value: Number(form.targetValue),
            unit: form.targetUnit.trim(),
          }
        : null,
    };

    setSubmitting(true);
    try {
      await onSubmit(payload);
      onClose();
    } catch (err) {
      setServerError(err.message || 'Could not save habit.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="habit-modal-title"
    >
      <div className="modal-panel">
        <div className="modal-header">
          <h2 id="habit-modal-title">
            {isEditing ? 'Edit Habit' : 'Create New Habit'}
          </h2>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="modal-form">
          {serverError && (
            <div className="alert alert-error" role="alert">
              {serverError}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="habit-name">
              Habit Name <span className="required">*</span>
            </label>
            <input
              id="habit-name"
              type="text"
              value={form.name}
              onChange={(e) => {
                setForm((p) => ({ ...p, name: e.target.value }));
                setErrors((p) => ({ ...p, name: undefined }));
              }}
              placeholder="e.g., Drink 2L of water"
              maxLength={100}
              required
            />
            {errors.name && <p className="field-error">{errors.name}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="habit-description">Description (optional)</label>
            <textarea
              id="habit-description"
              rows={2}
              value={form.description}
              onChange={(e) =>
                setForm((p) => ({ ...p, description: e.target.value }))
              }
              placeholder="Add motivation, timing, or notes..."
              maxLength={500}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="habit-category">Category</label>
              <select
                id="habit-category"
                value={form.category}
                onChange={(e) =>
                  setForm((p) => ({ ...p, category: e.target.value }))
                }
              >
                {HABIT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <span className="label-text">Frequency</span>
              <div className="segmented-control">
                <button
                  type="button"
                  className={form.frequency === 'daily' ? 'active' : ''}
                  onClick={() =>
                    setForm((p) => ({ ...p, frequency: 'daily' }))
                  }
                >
                  Daily
                </button>
                <button
                  type="button"
                  className={form.frequency === 'selected' ? 'active' : ''}
                  onClick={() =>
                    setForm((p) => ({ ...p, frequency: 'selected' }))
                  }
                >
                  Specific Days
                </button>
              </div>
            </div>
          </div>

          {form.frequency === 'selected' && (
            <div className="form-group">
              <span className="label-text">
                Scheduled Days <span className="required">*</span>
              </span>
              <div className="weekday-picker" role="group" aria-label="Weekdays">
                {WEEKDAY_OPTIONS.map((day) => {
                  const selected = form.scheduledDays.includes(day.value);
                  return (
                    <button
                      key={day.value}
                      type="button"
                      className={`weekday-pill ${selected ? 'selected' : ''}`}
                      aria-pressed={selected}
                      aria-label={day.full}
                      onClick={() => toggleWeekday(day.value)}
                    >
                      {day.short}
                    </button>
                  );
                })}
              </div>
              {errors.scheduledDays && (
                <p className="field-error">{errors.scheduledDays}</p>
              )}
            </div>
          )}

          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={form.hasTarget}
                onChange={(e) =>
                  setForm((p) => ({ ...p, hasTarget: e.target.checked }))
                }
              />
              <span>Set a daily target (e.g., 30 minutes, 2 litres)</span>
            </label>
          </div>

          {form.hasTarget && (
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="target-value">Target Value</label>
                <input
                  id="target-value"
                  type="number"
                  step="any"
                  min="0.1"
                  value={form.targetValue}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, targetValue: e.target.value }));
                    setErrors((p) => ({ ...p, targetValue: undefined }));
                  }}
                  placeholder="e.g., 30"
                />
                {errors.targetValue && (
                  <p className="field-error">{errors.targetValue}</p>
                )}
              </div>
              <div className="form-group">
                <label htmlFor="target-unit">Unit</label>
                <input
                  id="target-unit"
                  type="text"
                  value={form.targetUnit}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, targetUnit: e.target.value }));
                    setErrors((p) => ({ ...p, targetUnit: undefined }));
                  }}
                  placeholder="e.g., minutes, litres, pages"
                  maxLength={40}
                />
                {errors.targetUnit && (
                  <p className="field-error">{errors.targetUnit}</p>
                )}
              </div>
            </div>
          )}

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting
                ? 'Saving...'
                : isEditing
                  ? 'Save Changes'
                  : 'Create Habit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

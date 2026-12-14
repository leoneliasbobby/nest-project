import { useCallback, useEffect, useState } from 'react';
import {
  createHabit,
  deleteHabit,
  fetchHabits,
  fetchProgressSummary,
  markHabitComplete,
  undoHabitCompletion,
  updateHabit,
} from '../services/api';
import { getLocalMonthStr, getLocalTodayStr } from '../utils/dateUtils';

export function useHabitTracker() {
  const [todayDate, setTodayDate] = useState(getLocalTodayStr);
  const [selectedMonth, setSelectedMonth] = useState(() =>
    getLocalMonthStr(getLocalTodayStr())
  );
  const [habits, setHabits] = useState([]);
  const [archivedHabits, setArchivedHabits] = useState([]);
  const [progressSummary, setProgressSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [busyHabitId, setBusyHabitId] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const loadData = useCallback(
    async ({ silent = false, monthOverride } = {}) => {
      const currentDay = getLocalTodayStr();
      setTodayDate(currentDay);
      const targetMonth = monthOverride || selectedMonth;

      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const [habitsRes, archivedRes, progressRes] = await Promise.all([
          fetchHabits({ date: currentDay }),
          fetchHabits({ date: currentDay, archivedOnly: true }),
          fetchProgressSummary({ date: currentDay, month: targetMonth }),
        ]);

        setHabits(habitsRes.habits || []);
        setArchivedHabits(archivedRes.habits || []);
        setProgressSummary(progressRes);
      } catch (err) {
        setError(err.message || 'Failed to load habit data.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [selectedMonth]
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  const changeSelectedMonth = useCallback(
    async (newMonth) => {
      setSelectedMonth(newMonth);
      await loadData({ silent: true, monthOverride: newMonth });
    },
    [loadData]
  );

  const addHabit = useCallback(
    async (payload) => {
      await createHabit(payload);
      await loadData({ silent: true });
      showToast(`Created "${payload.name}"`);
    },
    [loadData, showToast]
  );

  const editHabit = useCallback(
    async (habitId, payload) => {
      await updateHabit(habitId, payload, todayDate);
      await loadData({ silent: true });
      showToast('Habit updated');
    },
    [loadData, showToast, todayDate]
  );

  const removeHabit = useCallback(
    async (habitId, habitName) => {
      setBusyHabitId(habitId);
      try {
        await deleteHabit(habitId);
        await loadData({ silent: true });
        showToast(`Deleted "${habitName || 'habit'}"`);
      } finally {
        setBusyHabitId(null);
      }
    },
    [loadData, showToast]
  );

  const toggleArchiveHabit = useCallback(
    async (habit) => {
      setBusyHabitId(habit._id);
      try {
        await updateHabit(
          habit._id,
          { isArchived: !habit.isArchived },
          todayDate
        );
        await loadData({ silent: true });
        showToast(
          habit.isArchived
            ? `Restored "${habit.name}"`
            : `Archived "${habit.name}"`
        );
      } finally {
        setBusyHabitId(null);
      }
    },
    [loadData, showToast, todayDate]
  );

  const toggleTodayCompletion = useCallback(
    async (habit) => {
      setBusyHabitId(habit._id);
      setError(null);
      try {
        if (habit.completedToday && habit.todayCompletionId) {
          await undoHabitCompletion(habit.todayCompletionId);
          showToast(`Marked "${habit.name}" as not completed`, 'info');
        } else {
          await markHabitComplete(habit._id, todayDate);
          showToast(`Completed "${habit.name}"!`);
        }
        await loadData({ silent: true });
      } catch (err) {
        setError(err.message || 'Could not update completion status.');
        showToast(err.message || 'Action failed', 'error');
      } finally {
        setBusyHabitId(null);
      }
    },
    [loadData, showToast, todayDate]
  );

  return {
    todayDate,
    selectedMonth,
    habits,
    archivedHabits,
    progressSummary,
    loading,
    refreshing,
    error,
    busyHabitId,
    toast,
    dismissToast: () => setToast(null),
    refreshData: () => loadData({ silent: true }),
    changeSelectedMonth,
    addHabit,
    editHabit,
    removeHabit,
    toggleArchiveHabit,
    toggleTodayCompletion,
  };
}

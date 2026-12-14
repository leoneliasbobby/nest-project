import { useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import ConfirmModal from './components/ConfirmModal';
import HabitFormModal from './components/HabitFormModal';
import Layout from './components/Layout';
import { useHabitTracker } from './hooks/useHabitTracker';
import { useSettings } from './hooks/useSettings';
import DashboardPage from './pages/DashboardPage';
import HabitsPage from './pages/HabitsPage';
import ProgressPage from './pages/ProgressPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [habitModalOpen, setHabitModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [deletingHabit, setDeletingHabit] = useState(null);

  const { settings, updateSetting } = useSettings();
  const {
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
    dismissToast,
    refreshData,
    changeSelectedMonth,
    addHabit,
    editHabit,
    removeHabit,
    toggleArchiveHabit,
    toggleTodayCompletion,
  } = useHabitTracker();

  function openCreateModal() {
    setEditingHabit(null);
    setHabitModalOpen(true);
  }

  function openEditModal(habit) {
    setEditingHabit(habit);
    setHabitModalOpen(true);
  }

  async function handleSaveHabit(payload) {
    if (editingHabit) {
      await editHabit(editingHabit._id, payload);
    } else {
      await addHabit(payload);
    }
  }

  async function handleConfirmDelete() {
    if (!deletingHabit) return;
    await removeHabit(deletingHabit._id, deletingHabit.name);
    setDeletingHabit(null);
  }

  return (
    <Layout
      activePage={activePage}
      onNavigate={setActivePage}
      onOpenNewHabit={openCreateModal}
      onRefresh={refreshData}
      refreshing={refreshing}
    >
      {error && (
        <div className="alert alert-error page-banner" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{error}</span>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={refreshData}
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="loading-state" role="status" aria-live="polite">
          <div className="spinner" aria-hidden="true" />
          <p>Loading your habits...</p>
        </div>
      ) : (
        <>
          {activePage === 'dashboard' && (
            <DashboardPage
              todayDate={todayDate}
              habits={habits}
              progressSummary={progressSummary}
              showUnscheduled={settings.showUnscheduledOnDashboard}
              busyHabitId={busyHabitId}
              onToggleCompletion={toggleTodayCompletion}
              onOpenNewHabit={openCreateModal}
              onNavigate={setActivePage}
            />
          )}

          {activePage === 'habits' && (
            <HabitsPage
              habits={habits}
              busyHabitId={busyHabitId}
              onOpenNewHabit={openCreateModal}
              onEditHabit={openEditModal}
              onRequestDelete={setDeletingHabit}
              onToggleArchive={toggleArchiveHabit}
              onToggleCompletion={toggleTodayCompletion}
            />
          )}

          {activePage === 'progress' && (
            <ProgressPage
              todayDate={todayDate}
              selectedMonth={selectedMonth}
              progressSummary={progressSummary}
              weekStartsOn={settings.weekStartsOn}
              onChangeMonth={changeSelectedMonth}
            />
          )}

          {activePage === 'settings' && (
            <SettingsPage
              settings={settings}
              onUpdateSetting={updateSetting}
              archivedHabits={archivedHabits}
              busyHabitId={busyHabitId}
              onRestoreHabit={toggleArchiveHabit}
              onRequestDelete={setDeletingHabit}
            />
          )}
        </>
      )}

      <HabitFormModal
        isOpen={habitModalOpen}
        initialHabit={editingHabit}
        onClose={() => {
          setHabitModalOpen(false);
          setEditingHabit(null);
        }}
        onSubmit={handleSaveHabit}
      />

      <ConfirmModal
        isOpen={Boolean(deletingHabit)}
        title="Delete Habit?"
        message={
          deletingHabit
            ? `Are you sure you want to delete "${deletingHabit.name}"? All completion history and streaks for this habit will be permanently removed.`
            : ''
        }
        busy={Boolean(deletingHabit && busyHabitId === deletingHabit._id)}
        onCancel={() => setDeletingHabit(null)}
        onConfirm={handleConfirmDelete}
      />

      {toast && (
        <div className={`toast toast-${toast.type}`} role="status" aria-live="polite">
          <span>{toast.message}</span>
          <button
            type="button"
            className="toast-close"
            onClick={dismissToast}
            aria-label="Dismiss notification"
          >
            <X size={14} />
          </button>
        </div>
      )}
    </Layout>
  );
}

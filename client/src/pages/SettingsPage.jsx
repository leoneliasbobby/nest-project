import { useEffect, useState } from 'react';
import {
  ArchiveRestore,
  CheckCircle,
  Download,
  Moon,
  RefreshCw,
  Server,
  Sun,
  Trash2,
  XCircle,
} from 'lucide-react';
import { checkHealth, exportProgressBackup } from '../services/api';
import { formatFrequencyLabel } from '../utils/dateUtils';

export default function SettingsPage({
  settings,
  onUpdateSetting,
  archivedHabits,
  busyHabitId,
  onRestoreHabit,
  onRequestDelete,
}) {
  const [health, setHealth] = useState({ status: 'checking', database: '...' });
  const [checkingHealth, setCheckingHealth] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');

  async function loadHealth() {
    setCheckingHealth(true);
    try {
      const res = await checkHealth();
      setHealth({
        status: res.status || 'ok',
        database: res.database || 'connected',
        timestamp: res.timestamp,
      });
    } catch {
      setHealth({ status: 'unreachable', database: 'disconnected' });
    } finally {
      setCheckingHealth(false);
    }
  }

  useEffect(() => {
    loadHealth();
  }, []);

  async function handleExportJson() {
    setExporting(true);
    setExportError('');
    try {
      const data = await exportProgressBackup();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `habit-tracker-backup-${new Date()
        .toISOString()
        .slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setExportError(err.message || 'Failed to export data.');
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Preferences &amp; System</p>
          <h1>Settings</h1>
        </div>
      </div>

      <div className="settings-grid">
        <section className="panel">
          <h2>Appearance &amp; Display</h2>

          <div className="setting-row">
            <div>
              <div className="setting-title">Color Theme</div>
              <div className="setting-desc">
                Switch between light and dark interface themes.
              </div>
            </div>
            <div className="segmented-control">
              <button
                type="button"
                className={settings.theme === 'light' ? 'active' : ''}
                onClick={() => onUpdateSetting('theme', 'light')}
              >
                <Sun size={14} aria-hidden="true" />
                <span>Light</span>
              </button>
              <button
                type="button"
                className={settings.theme === 'dark' ? 'active' : ''}
                onClick={() => onUpdateSetting('theme', 'dark')}
              >
                <Moon size={14} aria-hidden="true" />
                <span>Dark</span>
              </button>
            </div>
          </div>

          <div className="setting-row">
            <div>
              <div className="setting-title">Week Starts On</div>
              <div className="setting-desc">
                Choose the first column of the Progress completion calendar.
              </div>
            </div>
            <div className="segmented-control">
              <button
                type="button"
                className={settings.weekStartsOn === 1 ? 'active' : ''}
                onClick={() => onUpdateSetting('weekStartsOn', 1)}
              >
                Monday
              </button>
              <button
                type="button"
                className={settings.weekStartsOn === 0 ? 'active' : ''}
                onClick={() => onUpdateSetting('weekStartsOn', 0)}
              >
                Sunday
              </button>
            </div>
          </div>

          <div className="setting-row">
            <div>
              <label htmlFor="toggle-unscheduled" className="setting-title">
                Show Unscheduled Habits on Dashboard
              </label>
              <div className="setting-desc">
                Include habits not scheduled for today on the main Dashboard list.
              </div>
            </div>
            <input
              id="toggle-unscheduled"
              type="checkbox"
              className="toggle-checkbox"
              checked={settings.showUnscheduledOnDashboard}
              onChange={(e) =>
                onUpdateSetting('showUnscheduledOnDashboard', e.target.checked)
              }
            />
          </div>
        </section>

        <section className="panel">
          <h2>Data &amp; Connection</h2>

          <div className="setting-row">
            <div>
              <div className="setting-title">Export Habit Data</div>
              <div className="setting-desc">
                Download all habits and completion records as a JSON backup.
              </div>
            </div>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={handleExportJson}
              disabled={exporting}
            >
              <Download size={16} aria-hidden="true" />
              <span>{exporting ? 'Exporting...' : 'Export JSON'}</span>
            </button>
          </div>
          {exportError && <p className="field-error">{exportError}</p>}

          <div className="setting-row">
            <div>
              <div className="setting-title">
                <Server size={15} aria-hidden="true" /> Backend &amp; Database
              </div>
              <div className="setting-desc health-badges">
                <span
                  className={`health-pill ${
                    health.status === 'ok' ? 'ok' : 'bad'
                  }`}
                >
                  {health.status === 'ok' ? (
                    <CheckCircle size={13} aria-hidden="true" />
                  ) : (
                    <XCircle size={13} aria-hidden="true" />
                  )}
                  API: {health.status}
                </span>
                <span
                  className={`health-pill ${
                    health.database === 'connected' ? 'ok' : 'bad'
                  }`}
                >
                  MongoDB: {health.database}
                </span>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={loadHealth}
              disabled={checkingHealth}
            >
              <RefreshCw
                size={14}
                className={checkingHealth ? 'spin' : ''}
                aria-hidden="true"
              />
              <span>Re-check</span>
            </button>
          </div>
        </section>
      </div>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2>Archived Habits ({archivedHabits.length})</h2>
            <p className="muted-text">
              Restore archived habits to resume tracking, or delete them permanently.
            </p>
          </div>
        </div>

        {archivedHabits.length === 0 ? (
          <p className="muted-text">No archived habits.</p>
        ) : (
          <div className="archived-list">
            {archivedHabits.map((habit) => (
              <div key={habit._id} className="archived-item">
                <div>
                  <div className="archived-name">{habit.name}</div>
                  <div className="muted-text">
                    {habit.category} · {formatFrequencyLabel(habit)}
                  </div>
                </div>
                <div className="archived-actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    disabled={busyHabitId === habit._id}
                    onClick={() => onRestoreHabit(habit)}
                  >
                    <ArchiveRestore size={15} aria-hidden="true" />
                    <span>Restore</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm danger"
                    disabled={busyHabitId === habit._id}
                    onClick={() => onRequestDelete(habit)}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

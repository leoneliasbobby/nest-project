import {
  BarChart3,
  CheckSquare,
  Flame,
  LayoutDashboard,
  Plus,
  RefreshCw,
  Settings,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'habits', label: 'My Habits', icon: CheckSquare },
  { id: 'progress', label: 'Progress', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Layout({
  activePage,
  onNavigate,
  onOpenNewHabit,
  onRefresh,
  refreshing,
  children,
}) {
  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Main navigation">
        <div className="sidebar-brand">
          <div className="brand-icon" aria-hidden="true">
            <Flame size={22} />
          </div>
          <div>
            <span className="brand-title">HabitPulse</span>
            <span className="brand-subtitle">Daily Habit Tracker</span>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-primary btn-block sidebar-cta"
          onClick={onOpenNewHabit}
        >
          <Plus size={18} aria-hidden="true" />
          <span>New Habit</span>
        </button>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-link ${isActive ? 'is-active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onNavigate(item.id)}
              >
                <Icon size={19} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="btn btn-ghost btn-sm btn-block"
            onClick={onRefresh}
            disabled={refreshing}
          >
            <RefreshCw
              size={15}
              className={refreshing ? 'spin' : ''}
              aria-hidden="true"
            />
            <span>{refreshing ? 'Syncing...' : 'Refresh Data'}</span>
          </button>
        </div>
      </aside>

      <div className="main-wrapper">
        <header className="mobile-header">
          <div className="mobile-brand">
            <div className="brand-icon small" aria-hidden="true">
              <Flame size={18} />
            </div>
            <span className="brand-title">HabitPulse</span>
          </div>
          <div className="mobile-header-actions">
            <button
              type="button"
              className="btn btn-ghost btn-icon"
              aria-label="Refresh habit data"
              onClick={onRefresh}
              disabled={refreshing}
            >
              <RefreshCw
                size={18}
                className={refreshing ? 'spin' : ''}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={onOpenNewHabit}
            >
              <Plus size={16} aria-hidden="true" />
              <span>Add</span>
            </button>
          </div>
        </header>

        <main className="main-content">{children}</main>

        <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`mobile-nav-item ${isActive ? 'is-active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onNavigate(item.id)}
              >
                <Icon size={20} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

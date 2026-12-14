import { formatShortDate } from '../utils/dateUtils';

export default function WeeklyTrendChart({ days = [] }) {
  if (!days || days.length === 0) {
    return <p className="muted-text">No weekly data available yet.</p>;
  }

  return (
    <div className="weekly-chart" role="img" aria-label="7-day habit completion trend">
      <div className="weekly-bars">
        {days.map((day) => {
          const heightPct = Math.max(4, day.percentage);
          return (
            <div key={day.date} className="weekly-bar-col">
              <div className="bar-value-label">{day.percentage}%</div>
              <div className="bar-track">
                <div
                  className={`bar-fill ${
                    day.percentage === 100 && day.scheduledCount > 0
                      ? 'is-full'
                      : ''
                  }`}
                  style={{ height: `${heightPct}%` }}
                  title={`${formatShortDate(day.date)}: ${day.completedCount}/${day.scheduledCount} completed (${day.percentage}%)`}
                />
              </div>
              <div className="bar-day-label">{day.dayLabel}</div>
              <div className="bar-count-label">
                {day.completedCount}/{day.scheduledCount}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  accent = 'primary',
  progress,
}) {
  return (
    <div className={`stat-card accent-${accent}`}>
      <div className="stat-card-header">
        <span className="stat-label">{label}</span>
        {Icon && (
          <span className="stat-icon" aria-hidden="true">
            <Icon size={18} />
          </span>
        )}
      </div>
      <div className="stat-value">{value}</div>
      {typeof progress === 'number' && (
        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={label}
        >
          <div
            className="progress-fill"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      )}
      {subtext && <p className="stat-subtext">{subtext}</p>}
    </div>
  );
}

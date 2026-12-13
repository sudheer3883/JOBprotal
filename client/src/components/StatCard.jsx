const StatCard = ({ title, value, icon: Icon, color = '#1D4ED8', bg = '#EFF6FF', subtitle }) => {
  return (
    <div className="jobify-card p-4 h-100">
      <div className="d-flex justify-content-between align-items-start gap-3">
        <div>
          <p className="text-muted small fw-medium mb-1">{title}</p>
          <h3 className="fw-bold mb-1">{value ?? 0}</h3>
          {subtitle && <span className="text-muted" style={{ fontSize: '0.78rem' }}>{subtitle}</span>}
        </div>
        {Icon && (
          <div
            className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
            style={{ width: 46, height: 46, backgroundColor: bg, color }}
          >
            <Icon size={22} />
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;

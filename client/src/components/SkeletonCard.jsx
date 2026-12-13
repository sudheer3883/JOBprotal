export const SkeletonCard = () => (
  <div className="jobify-card p-4 h-100">
    <div className="d-flex align-items-center gap-3 mb-3">
      <div className="skeleton-box" style={{ width: 50, height: 50 }} />
      <div className="flex-grow-1">
        <div className="skeleton-box mb-2" style={{ height: 18, width: '75%' }} />
        <div className="skeleton-box" style={{ height: 14, width: '45%' }} />
      </div>
    </div>
    <div className="d-flex gap-2 mb-3">
      <div className="skeleton-box" style={{ height: 22, width: 70 }} />
      <div className="skeleton-box" style={{ height: 22, width: 70 }} />
    </div>
    <div className="skeleton-box mb-2" style={{ height: 14, width: '60%' }} />
    <div className="skeleton-box mb-3" style={{ height: 14, width: '50%' }} />
    <div className="skeleton-box mt-4" style={{ height: 32, width: '100%' }} />
  </div>
);

export const SkeletonList = ({ count = 6, colClass = 'col-md-6 col-lg-4' }) => (
  <div className="row g-4">
    {Array.from({ length: count }).map((_, i) => (
      <div className={colClass} key={i}>
        <SkeletonCard />
      </div>
    ))}
  </div>
);

export default SkeletonCard;

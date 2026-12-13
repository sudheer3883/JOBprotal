import { FiInbox } from 'react-icons/fi';

const EmptyState = ({ icon: Icon = FiInbox, title, description, action }) => {
  return (
    <div className="jobify-card p-5 text-center my-3">
      <div
        className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
        style={{ width: 64, height: 64, backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }}
      >
        <Icon size={28} />
      </div>
      <h5 className="fw-bold mb-2">{title}</h5>
      {description && (
        <p className="text-muted mb-4 mx-auto" style={{ maxWidth: 420 }}>
          {description}
        </p>
      )}
      {action && <div>{action}</div>}
    </div>
  );
};

export default EmptyState;

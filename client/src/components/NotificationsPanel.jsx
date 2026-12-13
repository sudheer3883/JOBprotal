import { Link } from 'react-router-dom';
import { FiBell, FiCheck, FiCheckCircle } from 'react-icons/fi';
import { useNotifications } from '../context/NotificationContext';
import { timeAgo } from '../utils/formatters';
import EmptyState from './EmptyState';

const NotificationsPanel = () => {
  const { notifications, unreadCount, loading, markAsRead, markAllAsRead } = useNotifications();

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h3 className="fw-bold mb-1">Notifications</h3>
          <p className="text-muted mb-0">
            Stay updated on applications, interview invites, and skill-matched openings.
          </p>
        </div>
        {unreadCount > 0 && (
          <button className="btn btn-soft-primary btn-sm px-3 py-2 d-flex align-items-center gap-2" onClick={markAllAsRead}>
            <FiCheckCircle size={15} /> Mark All as Read ({unreadCount})
          </button>
        )}
      </div>

      {loading && notifications.length === 0 ? (
        <div className="jobify-card p-4">
          <div className="skeleton-box mb-3" style={{ height: 52 }} />
          <div className="skeleton-box mb-3" style={{ height: 52 }} />
          <div className="skeleton-box" style={{ height: 52 }} />
        </div>
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={FiBell}
          title="You're all caught up"
          description="New updates about your applications, interviews, and matching jobs will appear here."
        />
      ) : (
        <div className="jobify-card overflow-hidden">
          {notifications.map((notif) => (
            <div
              key={notif._id}
              className={`p-4 border-bottom d-flex justify-content-between align-items-start gap-3 ${
                !notif.isRead ? 'bg-primary bg-opacity-10' : ''
              }`}
            >
              <div className="d-flex gap-3">
                <div
                  className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 mt-1"
                  style={{
                    width: 40,
                    height: 40,
                    backgroundColor: notif.isRead ? '#F1F5F9' : 'var(--primary-soft)',
                    color: notif.isRead ? 'var(--text-muted)' : 'var(--primary)',
                  }}
                >
                  <FiBell size={18} />
                </div>
                <div>
                  <div className="d-flex align-items-center gap-2">
                    <h6 className="fw-bold mb-1">{notif.title}</h6>
                    {!notif.isRead && <span className="badge rounded-pill badge-soft-primary">New</span>}
                  </div>
                  <p className="text-muted small mb-2">{notif.message}</p>
                  <div className="d-flex align-items-center gap-3 small">
                    <span className="text-muted">{timeAgo(notif.createdAt)}</span>
                    {notif.link && (
                      <Link to={notif.link} className="fw-semibold text-primary">
                        View Details &rarr;
                      </Link>
                    )}
                  </div>
                </div>
              </div>

              {!notif.isRead && (
                <button
                  className="btn btn-light btn-sm border rounded-3 d-flex align-items-center gap-1 flex-shrink-0"
                  onClick={() => markAsRead(notif._id)}
                  title="Mark as read"
                >
                  <FiCheck size={14} /> Read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationsPanel;

import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  FiBriefcase,
  FiBell,
  FiLogOut,
  FiMenu,
  FiX,
  FiExternalLink,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { resolveAssetUrl } from '../services/api';
import { getInitials } from '../utils/formatters';

const DashboardLayout = ({ navItems = [], portalLabel = 'Dashboard' }) => {
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const notifItem = navItems.find((i) => i.to.includes('notifications'));

  return (
    <div className="dashboard-wrapper">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'show' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`dashboard-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="d-flex align-items-center justify-content-between px-4 py-3 border-bottom">
          <Link to="/" className="d-flex align-items-center gap-2 fw-bold fs-4 brand-font">
            <span
              className="d-inline-flex align-items-center justify-content-center rounded-3 text-white"
              style={{ width: 34, height: 34, backgroundColor: 'var(--primary)' }}
            >
              <FiBriefcase size={18} />
            </span>
            <span>
              Job<span style={{ color: 'var(--primary)' }}>ify</span>
            </span>
          </Link>
          <button
            className="btn btn-sm btn-light d-lg-none"
            onClick={() => setSidebarOpen(false)}
          >
            <FiX size={18} />
          </button>
        </div>

        <div className="px-4 pt-3 pb-1">
          <span className="text-uppercase fw-bold text-muted" style={{ fontSize: '0.7rem', letterSpacing: '0.06em' }}>
            {portalLabel}
          </span>
        </div>

        <nav className="flex-grow-1 overflow-auto py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isNotif = item.to.includes('notifications');
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} className="flex-shrink-0" />
                <span className="flex-grow-1">{item.label}</span>
                {isNotif && unreadCount > 0 && (
                  <span className="badge rounded-pill bg-danger" style={{ fontSize: '0.7rem' }}>
                    {unreadCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-top">
          <Link
            to="/jobs"
            className="btn btn-light border w-100 btn-sm mb-2 d-flex align-items-center justify-content-center gap-2 py-2"
          >
            <FiExternalLink size={14} /> Public Job Board
          </Link>
          <button
            onClick={handleLogout}
            className="btn btn-outline-danger w-100 btn-sm d-flex align-items-center justify-content-center gap-2 py-2 rounded-3"
          >
            <FiLogOut size={14} /> Sign Out
          </button>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="d-flex align-items-center gap-3">
            <button
              className="btn btn-light border d-lg-none p-2"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <FiMenu size={20} />
            </button>
            <span className="fw-semibold text-muted d-none d-sm-inline small">{portalLabel}</span>
          </div>

          <div className="d-flex align-items-center gap-3">
            {notifItem && (
              <Link to={notifItem.to} className="btn btn-light border rounded-circle p-2 position-relative">
                <FiBell size={18} />
                {unreadCount > 0 && (
                  <span
                    className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
                    style={{ fontSize: '0.65rem' }}
                  >
                    {unreadCount}
                  </span>
                )}
              </Link>
            )}

            <div className="d-flex align-items-center gap-2">
              {user?.avatar ? (
                <img
                  src={resolveAssetUrl(user.avatar)}
                  alt={user.name}
                  className="rounded-circle object-fit-cover"
                  style={{ width: 36, height: 36 }}
                />
              ) : (
                <span
                  className="rounded-circle d-inline-flex align-items-center justify-content-center text-white fw-bold"
                  style={{ width: 36, height: 36, backgroundColor: 'var(--primary)', fontSize: '0.85rem' }}
                >
                  {getInitials(user?.name)}
                </span>
              )}
              <div className="d-none sm:block d-md-block lh-sm">
                <div className="fw-semibold small">{user?.name}</div>
                <div className="text-muted text-capitalize" style={{ fontSize: '0.73rem' }}>
                  {user?.role}
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="p-3 p-md-4 flex-grow-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;

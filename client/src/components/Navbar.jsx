import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  FiBriefcase,
  FiBell,
  FiLogOut,
  FiLayout,
  FiMenu,
  FiX,
  FiUser,
  FiShield,
  FiHome,
  FiInfo,
  FiMail,
  FiUserPlus,
  FiPlusCircle,
  FiAward,
  FiGlobe,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { resolveAssetUrl } from '../services/api';
import { getInitials } from '../utils/formatters';

const Navbar = () => {
  const { user, logout, getDashboardPath } = useAuth();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const notifPath =
    user?.role === 'recruiter'
      ? '/recruiter/notifications'
      : user?.role === 'admin'
      ? '/admin/overview'
      : '/student/notifications';

  return (
    <nav className="navbar navbar-expand-xl jobify-navbar-blue sticky-top py-2">
      <div className="container-fluid px-3 px-lg-4">
        {/* Left Brand matching Screenshot 1 & 3 */}
        <Link className="navbar-brand d-flex align-items-center gap-2 text-white" to="/">
          <span className="brand-icon-gradient">
            <FiBriefcase size={19} />
          </span>
          <div className="lh-1">
            <div className="d-flex align-items-center gap-1 fw-bold fs-5 brand-font">
              <span className="text-white">Job</span>
              <span style={{ color: '#FB923C' }}>ify</span>
              <span
                className="rounded-circle ms-1"
                style={{ width: 7, height: 7, backgroundColor: '#22C55E', display: 'inline-block' }}
              />
            </div>
            <div
              className="text-uppercase fw-semibold"
              style={{ fontSize: '0.58rem', letterSpacing: '0.1em', color: '#CBD5E1', marginTop: 2 }}
            >
              CAREER &amp; INTERNSHIP GRID
            </div>
          </div>
        </Link>

        <button
          className="navbar-toggler border-0 text-white shadow-none"
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <FiX size={24} /> : <FiMenu size={24} />}
        </button>

        <div className={`collapse navbar-collapse ${mobileOpen ? 'show' : ''}`}>
          {/* Center Dark Pill Navigation Container */}
          <div className="mx-auto my-2 my-xl-0">
            <ul className="navbar-nav nav-pill-group">
              <li className="nav-item">
                <NavLink className="nav-link" to="/" end onClick={() => setMobileOpen(false)}>
                  <FiHome size={14} /> Home
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/jobs" onClick={() => setMobileOpen(false)}>
                  <FiBriefcase size={14} /> Jobs
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/internships" onClick={() => setMobileOpen(false)}>
                  <FiAward size={14} /> Internships
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/companies" onClick={() => setMobileOpen(false)}>
                  <FiGlobe size={14} /> Companies
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/about" onClick={() => setMobileOpen(false)}>
                  <FiInfo size={14} /> About
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/contact" onClick={() => setMobileOpen(false)}>
                  <FiMail size={14} /> Contact
                </NavLink>
              </li>
              {user && (
                <li className="nav-item">
                  <NavLink className="nav-link" to={getDashboardPath()} onClick={() => setMobileOpen(false)}>
                    <FiLayout size={14} /> Dashboard
                  </NavLink>
                </li>
              )}
            </ul>
          </div>

          {/* Right Side Actions */}
          <div className="d-flex flex-wrap align-items-center gap-2">
            {user ? (
              <>
                <Link
                  to={user.role === 'recruiter' ? '/recruiter/post-job' : user.role === 'admin' ? '/admin/jobs' : '/jobs'}
                  className="nav-role-btn nav-role-btn-register"
                  onClick={() => setMobileOpen(false)}
                >
                  <FiPlusCircle size={14} />
                  {user.role === 'recruiter' ? 'Post a Job' : user.role === 'admin' ? 'Moderate Jobs' : 'Browse Jobs'}
                </Link>

                <Link
                  to={notifPath}
                  className="btn btn-sm position-relative rounded-circle p-2 text-white"
                  style={{ backgroundColor: 'rgba(15, 23, 42, 0.35)', border: '1px solid rgba(255,255,255,0.16)' }}
                  title="Notifications"
                >
                  <FiBell size={16} />
                  {unreadCount > 0 && (
                    <span
                      className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
                      style={{ fontSize: '0.62rem' }}
                    >
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>

                <Link
                  to={getDashboardPath()}
                  className="d-flex align-items-center gap-2 rounded-pill px-2 py-1 pe-3"
                  style={{ backgroundColor: 'rgba(15, 23, 42, 0.32)', border: '1px solid rgba(255,255,255,0.16)' }}
                >
                  {user.avatar ? (
                    <img
                      src={resolveAssetUrl(user.avatar)}
                      alt={user.name}
                      className="rounded-circle object-fit-cover"
                      style={{ width: 28, height: 28 }}
                    />
                  ) : (
                    <span
                      className="rounded-circle d-inline-flex align-items-center justify-content-center fw-bold"
                      style={{ width: 28, height: 28, fontSize: '0.75rem', backgroundColor: '#FFF7ED', color: '#C2410C' }}
                    >
                      {getInitials(user.name)}
                    </span>
                  )}
                  <div className="lh-1 text-white">
                    <div className="fw-semibold" style={{ fontSize: '0.78rem' }}>{user.name}</div>
                    <div className="text-uppercase" style={{ fontSize: '0.6rem', color: '#CBD5E1' }}>
                      {user.role} PORTAL
                    </div>
                  </div>
                </Link>

                <button
                  onClick={handleLogout}
                  className="btn btn-sm rounded-pill px-3 py-1 fw-semibold text-white d-inline-flex align-items-center gap-1"
                  style={{ backgroundColor: '#EF4444', border: 'none' }}
                >
                  <FiLogOut size={13} /> Logout
                </button>
              </>
            ) : (
              /* Exact 4-pill top-right auth bar matching Screenshot 1 (+ Register, Student, Recruiter, Admin) */
              <>
                <Link
                  to="/register"
                  className="nav-role-btn nav-role-btn-register"
                  onClick={() => setMobileOpen(false)}
                >
                  <FiUserPlus size={14} /> Register
                </Link>
                <Link
                  to="/auth/student"
                  className="nav-role-btn nav-role-btn-student"
                  onClick={() => setMobileOpen(false)}
                >
                  <FiUser size={14} /> Student
                </Link>
                <Link
                  to="/auth/recruiter"
                  className="nav-role-btn nav-role-btn-recruiter"
                  onClick={() => setMobileOpen(false)}
                >
                  <FiBriefcase size={14} /> Recruiter
                </Link>
                <Link
                  to="/auth/admin"
                  className="nav-role-btn nav-role-btn-admin"
                  onClick={() => setMobileOpen(false)}
                >
                  <FiShield size={14} /> Admin
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

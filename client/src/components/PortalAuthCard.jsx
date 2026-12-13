import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  FiUser,
  FiBriefcase,
  FiShield,
  FiMail,
  FiLock,
  FiArrowRight,
  FiUserPlus,
  FiEye,
  FiEyeOff,
  FiCheckCircle,
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const ROLE_META = {
  student: {
    label: 'Student',
    icon: FiUser,
    eyebrow: 'JOBIFY UNIFIED PORTAL',
    loginTitle: 'Student Portal Sign In',
    registerTitle: 'Student Portal Register',
    subtitle: 'Sign in to discover jobs & internships, upload your PDF resume & track applications',
    emailLabel: 'Student Registered Email *',
    demoEmail: 'aarav@student.edu',
    demoLabel: 'Demo Student',
  },
  recruiter: {
    label: 'Recruiter',
    icon: FiBriefcase,
    eyebrow: 'JOBIFY EMPLOYER PORTAL',
    loginTitle: 'Recruiter Portal Sign In',
    registerTitle: 'Recruiter Portal Register',
    subtitle: 'Sign in to post jobs & internships, review resumes & schedule interviews',
    emailLabel: 'Recruiter Work Email *',
    demoEmail: 'sarah@technova.io',
    demoLabel: 'Demo Recruiter',
  },
  admin: {
    label: 'Admin',
    icon: FiShield,
    eyebrow: 'JOBIFY ADMIN CONSOLE',
    loginTitle: 'Admin Portal Sign In',
    registerTitle: 'Admin Portal Sign In',
    subtitle: 'Authorized administrator access to moderate jobs, companies & platform stats',
    emailLabel: 'Admin Email Address *',
    demoEmail: 'admin@jobify.com',
    demoLabel: 'Demo Admin',
  },
};

const PortalAuthCard = ({
  role: controlledRole,
  onRoleChange,
  initialMode = 'login',
  compact = false,
}) => {
  const { user, login, register, getDashboardPath } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname;

  const [internalRole, setInternalRole] = useState(controlledRole || 'student');
  const activeRole = controlledRole || internalRole;

  const [mode, setMode] = useState(
    initialMode === 'register' && activeRole !== 'admin' ? 'register' : 'login'
  );
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [regForm, setRegForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    companyName: '',
    designation: '',
    location: '',
  });

  useEffect(() => {
    if (controlledRole) setInternalRole(controlledRole);
  }, [controlledRole]);

  useEffect(() => {
    if (activeRole === 'admin' && mode === 'register') {
      setMode('login');
    }
  }, [activeRole, mode]);

  const handleSelectRole = (nextRole) => {
    setInternalRole(nextRole);
    onRoleChange?.(nextRole);
    if (nextRole === 'admin') setMode('login');
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!loginForm.email || !loginForm.password) {
      toast.error('Please enter your email and password');
      return;
    }
    try {
      setSubmitting(true);
      const loggedUser = await login(loginForm.email, loginForm.password);
      if (loggedUser.role !== activeRole) {
        toast.info(`Signed in to your ${loggedUser.role} account`);
      } else {
        toast.success(`Welcome back, ${loggedUser.name}!`);
      }
      navigate(from || getDashboardPath(loggedUser.role), { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid credentials');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (demoEmail) => {
    try {
      setSubmitting(true);
      const loggedUser = await login(demoEmail, 'Password@123');
      toast.success(`Signed in as ${loggedUser.name}`);
      navigate(getDashboardPath(loggedUser.role), { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Demo sign in failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (regForm.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    if (regForm.password !== regForm.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (activeRole === 'recruiter' && !regForm.companyName.trim()) {
      toast.error('Company name is required for recruiters');
      return;
    }
    try {
      setSubmitting(true);
      const createdUser = await register({
        name: regForm.name,
        email: regForm.email,
        password: regForm.password,
        role: activeRole === 'recruiter' ? 'recruiter' : 'student',
        companyName: regForm.companyName,
        designation: regForm.designation,
        location: regForm.location,
      });
      toast.success('Registration successful! Welcome to Jobify.');
      navigate(getDashboardPath(createdUser.role), { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (user && compact) {
    return (
      <div className="portal-auth-card p-4 p-md-5">
        <div className="text-center mb-3">
          <div className="portal-icon-badge mb-3">
            <FiCheckCircle size={24} />
          </div>
          <div className="text-uppercase fw-bold" style={{ fontSize: '0.72rem', letterSpacing: '0.08em', color: 'var(--accent-hover)' }}>
            ACTIVE {user.role.toUpperCase()} SESSION
          </div>
          <h4 className="fw-bold mt-1 mb-1">{user.name}</h4>
          <p className="text-muted small mb-0">{user.email}</p>
        </div>
        <div className="d-grid gap-2 mt-4">
          <Link to={getDashboardPath(user.role)} className="btn btn-orange-gradient py-2">
            Go to {user.role.charAt(0).toUpperCase() + user.role.slice(1)} Dashboard <FiArrowRight className="ms-1" />
          </Link>
          <Link to="/jobs" className="btn btn-outline-jobify py-2">
            Browse Open Opportunities
          </Link>
        </div>
      </div>
    );
  }

  const meta = ROLE_META[activeRole] || ROLE_META.student;
  const ActiveIcon = meta.icon;

  return (
    <div className={`portal-auth-card ${compact ? 'p-4' : 'p-4 p-md-5'}`}>
      {/* Centered Gradient Icon + Eyebrow + Heading (matching Screenshot 2) */}
      <div className="text-center mb-3">
        <div className="portal-icon-badge mb-3">
          <ActiveIcon size={22} />
        </div>
        <div
          className="text-uppercase fw-bold mb-1"
          style={{ fontSize: '0.7rem', letterSpacing: '0.1em', color: 'var(--accent-hover)' }}
        >
          {meta.eyebrow}
        </div>
        <h3 className="fw-bold mb-1">
          {mode === 'register' && activeRole !== 'admin' ? meta.registerTitle : meta.loginTitle}
        </h3>
        <p className="text-muted small mx-auto mb-0" style={{ maxWidth: 360 }}>
          {meta.subtitle}
        </p>
      </div>

      {/* 3 Role Tabs (Student | Recruiter | Admin) */}
      <div className="role-segmented-tabs mb-3" role="tablist" aria-label="Select Role">
        {['student', 'recruiter', 'admin'].map((r) => {
          const RIcon = ROLE_META[r].icon;
          return (
            <button
              key={r}
              type="button"
              role="tab"
              aria-selected={activeRole === r}
              className={`role-tab-btn ${activeRole === r ? 'active' : ''}`}
              onClick={() => handleSelectRole(r)}
            >
              <RIcon size={14} />
              <span>{ROLE_META[r].label}</span>
            </button>
          );
        })}
      </div>

      {/* Login / Register Form */}
      {mode === 'login' || activeRole === 'admin' ? (
        <form onSubmit={handleLoginSubmit}>
          <div className="mb-3">
            <label className="form-label fw-semibold small">{meta.emailLabel}</label>
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0">
                <FiMail className="text-muted" size={15} />
              </span>
              <input
                type="email"
                className="form-control border-start-0"
                placeholder={meta.demoEmail}
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="mb-2">
            <label className="form-label fw-semibold small">Password *</label>
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0">
                <FiLock className="text-muted" size={15} />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                className="form-control border-start-0 border-end-0"
                placeholder="Enter your password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                required
              />
              <button
                type="button"
                className="input-group-text bg-white border-start-0 text-muted"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <FiEyeOff size={15} /> : <FiEye size={15} />}
              </button>
            </div>
          </div>

          <div className="text-end mb-3">
            <Link to="/forgot-password" className="small fw-semibold" style={{ color: 'var(--accent-hover)' }}>
              Forgot Password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-orange-gradient w-100 py-2 d-flex align-items-center justify-content-center gap-2"
          >
            {submitting ? 'Signing In...' : `Sign In as ${meta.label}`}
            <FiArrowRight size={16} />
          </button>
        </form>
      ) : (
        <form onSubmit={handleRegisterSubmit}>
          <div className="row g-2">
            <div className="col-sm-6">
              <label className="form-label fw-semibold small mb-1">Full Name *</label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Aarav Mehta"
                value={regForm.name}
                onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                required
              />
            </div>
            <div className="col-sm-6">
              <label className="form-label fw-semibold small mb-1">Email Address *</label>
              <input
                type="email"
                className="form-control form-control-sm"
                placeholder="you@example.com"
                value={regForm.email}
                onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                required
              />
            </div>

            {activeRole === 'recruiter' && (
              <>
                <div className="col-sm-6">
                  <label className="form-label fw-semibold small mb-1">Company Name *</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Acme Tech"
                    value={regForm.companyName}
                    onChange={(e) => setRegForm({ ...regForm, companyName: e.target.value })}
                    required
                  />
                </div>
                <div className="col-sm-6">
                  <label className="form-label fw-semibold small mb-1">Designation</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Talent Recruiter"
                    value={regForm.designation}
                    onChange={(e) => setRegForm({ ...regForm, designation: e.target.value })}
                  />
                </div>
              </>
            )}

            <div className="col-12">
              <label className="form-label fw-semibold small mb-1">Location</label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="City, Country or Remote"
                value={regForm.location}
                onChange={(e) => setRegForm({ ...regForm, location: e.target.value })}
              />
            </div>

            <div className="col-sm-6">
              <label className="form-label fw-semibold small mb-1">Password *</label>
              <input
                type="password"
                className="form-control form-control-sm"
                placeholder="Min. 6 characters"
                minLength={6}
                value={regForm.password}
                onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                required
              />
            </div>
            <div className="col-sm-6">
              <label className="form-label fw-semibold small mb-1">Confirm Password *</label>
              <input
                type="password"
                className="form-control form-control-sm"
                placeholder="Repeat password"
                minLength={6}
                value={regForm.confirmPassword}
                onChange={(e) => setRegForm({ ...regForm, confirmPassword: e.target.value })}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-orange-gradient w-100 py-2 mt-3 d-flex align-items-center justify-content-center gap-2"
          >
            <FiUserPlus size={16} />
            {submitting ? 'Creating Account...' : `Register as ${meta.label}`}
          </button>
        </form>
      )}

      {/* Outlined Warm-Orange Switch Box matching Screenshot 2 */}
      {activeRole !== 'admin' && (
        <div className="auth-switch-box mt-3">
          {mode === 'login' ? (
            <span>
              Don&apos;t have a {activeRole} account yet?{' '}
              <button
                type="button"
                onClick={() => setMode('register')}
                className="btn btn-link p-0 fw-bold text-decoration-underline"
                style={{ color: 'var(--accent-hover)', fontSize: '0.84rem' }}
              >
                Register Here
              </button>
            </span>
          ) : (
            <span>
              Already have a {activeRole} account?{' '}
              <button
                type="button"
                onClick={() => setMode('login')}
                className="btn btn-link p-0 fw-bold text-decoration-underline"
                style={{ color: 'var(--primary)', fontSize: '0.84rem' }}
              >
                Sign In Here
              </button>
            </span>
          )}
        </div>
      )}

      {/* Instant Demo Login Row */}
      <div className="mt-3 pt-2 d-flex align-items-center justify-content-between gap-2">
        <span className="text-muted" style={{ fontSize: '0.75rem' }}>
          Quick test access:
        </span>
        <button
          type="button"
          disabled={submitting}
          onClick={() => handleDemoLogin(meta.demoEmail)}
          className="btn btn-soft-primary btn-sm px-3 py-1"
        >
          {meta.demoLabel}
        </button>
      </div>
    </div>
  );
};

export default PortalAuthCard;

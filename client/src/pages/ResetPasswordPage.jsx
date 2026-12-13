import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FiLock, FiCheckCircle } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../services/api';

const ResetPasswordPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    try {
      setSubmitting(true);
      const { data } = await api.post('/auth/reset-password', { token, password });
      toast.success(data.message);
      navigate('/login');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Reset failed or token expired');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page-wrapper py-5 d-flex align-items-center">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-7 col-lg-5">
            <div className="portal-auth-card p-4 p-md-5">
              <div className="text-center mb-4">
                <div className="portal-icon-badge mb-3">
                  <FiLock size={22} />
                </div>
                <div
                  className="text-uppercase fw-bold mb-1"
                  style={{ fontSize: '0.7rem', letterSpacing: '0.1em', color: 'var(--accent-hover)' }}
                >
                  SECURITY UPDATE
                </div>
                <h3 className="fw-bold mb-1">Reset Your Password</h3>
                <p className="text-muted small mb-0">Enter a new secure password for your account</p>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-semibold small">New Password</label>
                  <input
                    type="password"
                    className="form-control"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={6}
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="form-label fw-semibold small">Confirm New Password</label>
                  <input
                    type="password"
                    className="form-control"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    minLength={6}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-orange-gradient w-100 py-2" disabled={submitting}>
                  <FiCheckCircle className="me-2" />
                  {submitting ? 'Updating...' : 'Reset Password'}
                </button>
              </form>

              <div className="text-center mt-4">
                <Link to="/login" className="text-primary small fw-semibold">
                  Back to Sign In
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMail, FiArrowLeft, FiKey } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../services/api';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resetToken, setResetToken] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const { data } = await api.post('/auth/forgot-password', { email });
      toast.success(data.message);
      if (data.resetToken) {
        setResetToken(data.resetToken);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to process request');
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
                  <FiKey size={22} />
                </div>
                <div
                  className="text-uppercase fw-bold mb-1"
                  style={{ fontSize: '0.7rem', letterSpacing: '0.1em', color: 'var(--accent-hover)' }}
                >
                  ACCOUNT RECOVERY
                </div>
                <h3 className="fw-bold mb-1">Forgot Password?</h3>
                <p className="text-muted small mb-0">
                  Enter your registered email to receive a password reset link
                </p>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-semibold small">Email Address</label>
                  <div className="input-group">
                    <span className="input-group-text bg-white">
                      <FiMail className="text-muted" />
                    </span>
                    <input
                      type="email"
                      className="form-control"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <button type="submit" className="btn btn-orange-gradient w-100 py-2" disabled={submitting}>
                  {submitting ? 'Generating Link...' : 'Send Reset Link'}
                </button>
              </form>

              {resetToken && (
                <div className="alert alert-success mt-4 small rounded-3">
                  <div className="fw-bold mb-1">Password Reset Token Ready</div>
                  <p className="mb-2">Click below to set your new password:</p>
                  <Link to={`/reset-password/${resetToken}`} className="btn btn-sm btn-success">
                    Reset Password Now
                  </Link>
                </div>
              )}

              <div className="text-center mt-4">
                <Link to="/login" className="text-muted small d-inline-flex align-items-center gap-1">
                  <FiArrowLeft size={14} /> Back to Sign In
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;

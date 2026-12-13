import { useState } from 'react';
import { FiLock, FiShield, FiUserCheck } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const AccountSettingsPanel = () => {
  const { user } = useAuth();
  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    try {
      setSaving(true);
      await api.put('/auth/change-password', {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      toast.success('Password updated successfully');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update password');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="mb-4">
        <h3 className="fw-bold mb-1">Account Settings</h3>
        <p className="text-muted mb-0">Manage your security credentials and account status.</p>
      </div>

      <div className="row g-4">
        <div className="col-lg-5">
          <div className="jobify-card p-4 h-100">
            <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
              <FiUserCheck className="text-primary" /> Account Overview
            </h5>
            <div className="d-flex flex-column gap-3 small">
              <div className="p-3 bg-light rounded-3">
                <div className="text-muted">Signed In As</div>
                <div className="fw-semibold fs-6">{user?.name}</div>
              </div>
              <div className="p-3 bg-light rounded-3">
                <div className="text-muted">Email Address</div>
                <div className="fw-semibold">{user?.email}</div>
              </div>
              <div className="p-3 bg-light rounded-3 d-flex justify-content-between align-items-center">
                <div>
                  <div className="text-muted">Role &amp; Status</div>
                  <div className="fw-semibold text-capitalize">{user?.role}</div>
                </div>
                <span className="badge rounded-pill badge-soft-success px-3 py-2">
                  <FiShield className="me-1" /> Active
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="jobify-card p-4">
            <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
              <FiLock className="text-primary" /> Change Password
            </h5>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label fw-semibold small">Current Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={form.currentPassword}
                  onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold small">New Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={form.newPassword}
                  onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                  required
                  minLength={6}
                />
              </div>
              <div className="mb-4">
                <label className="form-label fw-semibold small">Confirm New Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  required
                  minLength={6}
                />
              </div>
              <button type="submit" className="btn btn-primary-jobify px-4" disabled={saving}>
                {saving ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountSettingsPanel;

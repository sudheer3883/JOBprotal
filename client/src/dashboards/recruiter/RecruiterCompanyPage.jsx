import { useState, useEffect } from 'react';
import { FiCamera, FiSave, FiCheckCircle } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api, { resolveAssetUrl } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { getInitials } from '../../utils/formatters';

const RecruiterCompanyPage = () => {
  const { refreshUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');
  const [verified, setVerified] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    designation: '',
    linkedinUrl: '',
    companyName: '',
    industry: '',
    size: '51-200',
    website: '',
    companyLocation: '',
    foundedYear: '',
    description: '',
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        const { data } = await api.get('/recruiters/profile');
        const p = data.profile || {};
        const c = data.company || {};
        setForm({
          fullName: p.fullName || '',
          phone: p.phone || '',
          designation: p.designation || '',
          linkedinUrl: p.linkedinUrl || '',
          companyName: c.name || '',
          industry: c.industry || '',
          size: c.size || '51-200',
          website: c.website || '',
          companyLocation: c.location || '',
          foundedYear: c.foundedYear || '',
          description: c.description || '',
        });
        setVerified(Boolean(c.verified));
        setLogoPreview(c.logo ? resolveAssetUrl(c.logo) : '');
      } catch {
        toast.error('Failed to load company profile');
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v !== undefined && v !== null) fd.append(k, v);
      });
      if (logoFile) fd.append('logo', logoFile);

      await api.put('/recruiters/profile', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      await refreshUser();
      toast.success('Company & recruiter profile updated!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="jobify-card p-5">
        <div className="skeleton-box" style={{ height: 300 }} />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4">
        <h3 className="fw-bold mb-1">Company &amp; Recruiter Profile</h3>
        <p className="text-muted mb-0">
          Customize your company branding and employer overview visible to candidates.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="d-flex flex-column gap-4">
        <div className="jobify-card p-4">
          <div className="d-flex flex-wrap align-items-center gap-4 pb-4 border-bottom mb-4">
            <div className="position-relative">
              <div className="company-logo-box" style={{ width: 88, height: 88, fontSize: '1.6rem' }}>
                {logoPreview ? (
                  <img src={logoPreview} alt={form.companyName} />
                ) : (
                  getInitials(form.companyName)
                )}
              </div>
              <label
                htmlFor="logoUpload"
                className="btn btn-primary-jobify btn-sm rounded-circle p-2 position-absolute bottom-0 end-0"
                style={{ cursor: 'pointer' }}
                title="Upload Company Logo"
              >
                <FiCamera size={14} />
              </label>
              <input
                type="file"
                id="logoUpload"
                accept="image/*"
                className="d-none"
                onChange={handleLogoChange}
              />
            </div>
            <div>
              <h5 className="fw-bold mb-1 d-flex align-items-center gap-2">
                {form.companyName || 'Your Company'}
                {verified && <FiCheckCircle size={16} className="text-primary" title="Verified" />}
              </h5>
              <p className="text-muted small mb-0">{form.industry} &bull; {form.companyLocation}</p>
            </div>
          </div>

          <h6 className="fw-bold mb-3">Company Information</h6>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label fw-semibold small">Company Name *</label>
              <input
                type="text"
                className="form-control"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-semibold small">Industry</label>
              <input
                type="text"
                className="form-control"
                value={form.industry}
                onChange={(e) => setForm({ ...form, industry: e.target.value })}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label fw-semibold small">Company Size</label>
              <select
                className="form-select"
                value={form.size}
                onChange={(e) => setForm({ ...form, size: e.target.value })}
              >
                {['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'].map((sz) => (
                  <option key={sz} value={sz}>
                    {sz} employees
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label fw-semibold small">Headquarters Location</label>
              <input
                type="text"
                className="form-control"
                value={form.companyLocation}
                onChange={(e) => setForm({ ...form, companyLocation: e.target.value })}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label fw-semibold small">Founded Year</label>
              <input
                type="number"
                className="form-control"
                value={form.foundedYear}
                onChange={(e) => setForm({ ...form, foundedYear: e.target.value })}
              />
            </div>
            <div className="col-12">
              <label className="form-label fw-semibold small">Website URL</label>
              <input
                type="url"
                className="form-control"
                placeholder="https://company.com"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
              />
            </div>
            <div className="col-12">
              <label className="form-label fw-semibold small">About Company</label>
              <textarea
                rows="4"
                className="form-control"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
          </div>
        </div>

        <div className="jobify-card p-4">
          <h6 className="fw-bold mb-3">Recruiter Contact Details</h6>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label fw-semibold small">Recruiter Name *</label>
              <input
                type="text"
                className="form-control"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                required
              />
            </div>
            <div className="col-md-4">
              <label className="form-label fw-semibold small">Designation</label>
              <input
                type="text"
                className="form-control"
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label fw-semibold small">Phone</label>
              <input
                type="text"
                className="form-control"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
          </div>
        </div>

        <div className="d-flex justify-content-end">
          <button type="submit" className="btn btn-primary-jobify px-5 py-2" disabled={saving}>
            <FiSave className="me-2" />
            {saving ? 'Saving...' : 'Save Company Profile'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default RecruiterCompanyPage;

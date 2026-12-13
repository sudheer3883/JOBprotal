import { useState, useEffect } from 'react';
import { FiFileText, FiUpload, FiX, FiCheckCircle } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api, { resolveAssetUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ApplyModal = ({ show, onClose, job, onSuccess }) => {
  const { profile, refreshUser } = useAuth();
  const [phone, setPhone] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [useExistingResume, setUseExistingResume] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (profile) {
      setPhone(profile.phone || '');
      setUseExistingResume(Boolean(profile.resumeUrl));
    }
  }, [profile, show]);

  if (!show || !job) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!useExistingResume && !resumeFile) {
      toast.error('Please upload a PDF resume or use your saved resume');
      return;
    }
    if (useExistingResume && !profile?.resumeUrl && !resumeFile) {
      toast.error('No saved resume found in your profile. Please upload a PDF resume.');
      return;
    }

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('jobId', job._id);
      formData.append('phone', phone);
      formData.append('coverLetter', coverLetter);
      if (resumeFile && !useExistingResume) {
        formData.append('resume', resumeFile);
      }

      await api.post('/applications', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      toast.success(`Application submitted for ${job.title}!`);
      await refreshUser();
      onSuccess?.();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(15, 23, 42, 0.55)', zIndex: 1055 }}
    >
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div className="modal-content border-0 rounded-4 shadow-lg">
          <div className="modal-header border-bottom px-4 py-3">
            <div>
              <h5 className="modal-title fw-bold mb-0">Apply for {job.title}</h5>
              <small className="text-muted">{job.companyName} &bull; {job.location}</small>
            </div>
            <button type="button" className="btn btn-light rounded-circle p-2" onClick={onClose}>
              <FiX size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body p-4">
              <div className="mb-3">
                <label className="form-label fw-semibold small">Contact Phone</label>
                <input
                  type="text"
                  className="form-control"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 123-4567"
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold small">Resume (PDF)</label>
                {profile?.resumeUrl && (
                  <div className="border rounded-3 p-3 mb-2 bg-light d-flex align-items-center justify-content-between flex-wrap gap-2">
                    <div className="form-check m-0">
                      <input
                        className="form-check-input"
                        type="radio"
                        id="useSavedResume"
                        checked={useExistingResume}
                        onChange={() => setUseExistingResume(true)}
                      />
                      <label className="form-check-label fw-medium d-flex align-items-center gap-2" htmlFor="useSavedResume">
                        <FiFileText className="text-primary" />
                        Use profile resume ({profile.resumeOriginalName || 'Resume.pdf'})
                        <FiCheckCircle className="text-success" size={14} />
                      </label>
                    </div>
                    <a
                      href={resolveAssetUrl(profile.resumeUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-sm btn-outline-jobify py-1 px-2"
                    >
                      Preview
                    </a>
                  </div>
                )}

                <div className="border rounded-3 p-3">
                  <div className="form-check mb-2">
                    <input
                      className="form-check-input"
                      type="radio"
                      id="uploadNewResume"
                      checked={!useExistingResume || !profile?.resumeUrl}
                      onChange={() => setUseExistingResume(false)}
                    />
                    <label className="form-check-label fw-medium" htmlFor="uploadNewResume">
                      <FiUpload className="me-2 text-primary" />
                      Upload a different PDF resume for this application
                    </label>
                  </div>
                  {(!useExistingResume || !profile?.resumeUrl) && (
                    <input
                      type="file"
                      accept="application/pdf"
                      className="form-control mt-2"
                      onChange={(e) => setResumeFile(e.target.files[0])}
                    />
                  )}
                </div>
              </div>

              <div className="mb-2">
                <label className="form-label fw-semibold small">Cover Letter / Note to Recruiter</label>
                <textarea
                  rows="4"
                  className="form-control"
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Highlight your relevant projects, skills, and why you're a strong fit..."
                />
              </div>
            </div>

            <div className="modal-footer border-top px-4 py-3">
              <button type="button" className="btn btn-outline-jobify" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary-jobify px-4" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ApplyModal;

import { useState, useEffect } from 'react';
import { FiFileText, FiUploadCloud, FiTrash2, FiExternalLink, FiCheckCircle } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api, { resolveAssetUrl } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/formatters';

const StudentResumePage = () => {
  const { refreshUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/students/profile');
      setProfile(data.profile);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      toast.error('Please select a PDF file first');
      return;
    }
    try {
      setUploading(true);
      const fd = new FormData();
      fd.append('resume', selectedFile);
      const { data } = await api.post('/students/resume', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setProfile(data.profile);
      setSelectedFile(null);
      await refreshUser();
      toast.success('Resume uploaded successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Resume upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete your saved resume?')) return;
    try {
      const { data } = await api.delete('/students/resume');
      setProfile(data.profile);
      await refreshUser();
      toast.success('Resume deleted');
    } catch {
      toast.error('Failed to delete resume');
    }
  };

  if (loading) {
    return (
      <div className="jobify-card p-5">
        <div className="skeleton-box" style={{ height: 220 }} />
      </div>
    );
  }

  const resumeFullUrl = profile?.resumeUrl ? resolveAssetUrl(profile.resumeUrl) : '';

  return (
    <div>
      <div className="mb-4">
        <h3 className="fw-bold mb-1">Resume Management</h3>
        <p className="text-muted mb-0">
          Upload, preview, replace, or delete your PDF resume used for one-click job applications.
        </p>
      </div>

      <div className="row g-4">
        <div className="col-lg-5">
          <div className="jobify-card p-4 h-100">
            <h5 className="fw-bold mb-3">
              {profile?.resumeUrl ? 'Replace Resume' : 'Upload PDF Resume'}
            </h5>
            <form onSubmit={handleUpload}>
              <div className="border border-dashed rounded-4 p-4 text-center bg-light mb-3">
                <FiUploadCloud size={36} className="text-primary mb-2" />
                <p className="small text-muted mb-2">PDF format only (Max 5MB)</p>
                <input
                  type="file"
                  accept="application/pdf"
                  className="form-control form-control-sm"
                  onChange={(e) => setSelectedFile(e.target.files[0])}
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary-jobify w-100 py-2"
                disabled={uploading || !selectedFile}
              >
                {uploading ? 'Uploading...' : profile?.resumeUrl ? 'Replace Current Resume' : 'Upload Resume'}
              </button>
            </form>

            {profile?.resumeUrl && (
              <div className="mt-4 pt-4 border-top">
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="fw-semibold small d-flex align-items-center gap-2">
                    <FiCheckCircle className="text-success" /> Active Resume
                  </span>
                  <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                    Updated {formatDate(profile.resumeUploadedAt)}
                  </span>
                </div>
                <div className="p-3 bg-light rounded-3 d-flex align-items-center justify-content-between gap-2 mb-3">
                  <span className="small fw-medium text-truncate">
                    <FiFileText className="me-2 text-primary" />
                    {profile.resumeOriginalName || 'Resume.pdf'}
                  </span>
                </div>
                <div className="d-flex gap-2">
                  <a
                    href={resumeFullUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-soft-primary btn-sm flex-grow-1 d-flex align-items-center justify-content-center gap-1"
                  >
                    <FiExternalLink size={14} /> Open PDF
                  </a>
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="btn btn-outline-danger btn-sm rounded-3 d-flex align-items-center gap-1"
                  >
                    <FiTrash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-7">
          <div className="jobify-card p-4 h-100">
            <h5 className="fw-bold mb-3">Resume Preview</h5>
            {resumeFullUrl ? (
              <iframe
                src={resumeFullUrl}
                title="Resume Preview"
                className="w-100 rounded-3 border"
                style={{ height: 480 }}
              />
            ) : (
              <div className="text-center py-5 text-muted">
                <FiFileText size={40} className="mb-3 opacity-50" />
                <p className="mb-0">Upload a PDF resume to preview it right here.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentResumePage;

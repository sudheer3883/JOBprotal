import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiCalendar, FiExternalLink, FiFileText, FiTrash2, FiVideo } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api, { resolveAssetUrl } from '../../services/api';
import { formatDate } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';

const STATUS_FILTERS = [
  'All',
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Selected',
  'Rejected',
];

const StudentApplications = () => {
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const loadApplications = async (status = statusFilter) => {
    try {
      setLoading(true);
      const { data } = await api.get('/applications/student', {
        params: status !== 'All' ? { status } : {},
      });
      setApplications(data.applications || []);
    } catch {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, []);

  const handleFilterChange = (status) => {
    setStatusFilter(status);
    loadApplications(status);
  };

  const handleWithdraw = async (id, title) => {
    if (!window.confirm(`Withdraw your application for "${title}"?`)) return;
    try {
      await api.delete(`/applications/${id}`);
      toast.success('Application withdrawn');
      setApplications((prev) => prev.filter((a) => a._id !== id));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to withdraw application');
    }
  };

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-1">My Applications</h3>
          <p className="text-muted mb-0">
            Track live hiring status, interview schedules, and application history.
          </p>
        </div>
        <Link to="/student/jobs" className="btn btn-primary-jobify btn-sm">
          Apply to More Roles
        </Link>
      </div>

      {/* Status Filter Pills */}
      <div className="d-flex flex-wrap gap-2 mb-4">
        {STATUS_FILTERS.map((st) => (
          <button
            key={st}
            onClick={() => handleFilterChange(st)}
            className={`btn btn-sm rounded-pill px-3 ${
              statusFilter === st ? 'btn-primary-jobify' : 'btn-outline-jobify'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="jobify-card p-4">
          <div className="skeleton-box" style={{ height: 180 }} />
        </div>
      ) : applications.length === 0 ? (
        <EmptyState
          icon={FiFileText}
          title="No applications found"
          description="Start applying to jobs or internships to track your progress here."
          action={
            <Link to="/student/jobs" className="btn btn-primary-jobify btn-sm">
              Browse Jobs
            </Link>
          }
        />
      ) : (
        <div className="d-flex flex-column gap-3">
          {applications.map((app) => {
            const job = app.job || {};
            const detailsPath = job.jobType === 'Internship' ? `/internships/${job._id}` : `/jobs/${job._id}`;
            return (
              <div key={app._id} className="jobify-card p-4">
                <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <Link to={detailsPath} className="fw-bold fs-5 text-dark">
                        {job.title || 'Job Listing'}
                      </Link>
                      <StatusBadge status={app.status} />
                    </div>
                    <div className="text-muted small mb-2">
                      <strong>{job.companyName}</strong> &bull; {job.location} &bull; {job.workMode} &bull; Applied on{' '}
                      {formatDate(app.createdAt)}
                    </div>
                  </div>

                  <div className="d-flex gap-2">
                    <a
                      href={resolveAssetUrl(app.resumeUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline-jobify btn-sm d-flex align-items-center gap-1"
                    >
                      <FiExternalLink size={14} /> Resume
                    </a>
                    <button
                      onClick={() => handleWithdraw(app._id, job.title)}
                      className="btn btn-outline-danger btn-sm rounded-3 d-flex align-items-center gap-1"
                    >
                      <FiTrash2 size={14} /> Withdraw
                    </button>
                  </div>
                </div>

                {/* Interview Details Banner */}
                {app.status === 'Interview Scheduled' && app.interviewDetails?.date && (
                  <div className="alert alert-info rounded-3 mt-3 mb-0 small">
                    <div className="fw-bold d-flex align-items-center gap-2 mb-1">
                      <FiCalendar /> Interview Scheduled: {app.interviewDetails.date} at{' '}
                      {app.interviewDetails.time}
                    </div>
                    <div className="d-flex flex-wrap gap-3">
                      <span>
                        <FiVideo className="me-1" /> Mode: {app.interviewDetails.mode}
                      </span>
                      {app.interviewDetails.linkOrLocation && (
                        <span>Location / Link: {app.interviewDetails.linkOrLocation}</span>
                      )}
                    </div>
                    {app.interviewDetails.notes && (
                      <div className="mt-1 text-dark">Notes: {app.interviewDetails.notes}</div>
                    )}
                  </div>
                )}

                {/* Status Timeline */}
                {app.statusHistory?.length > 0 && (
                  <div className="mt-3 pt-3 border-top d-flex flex-wrap gap-3 small text-muted">
                    {app.statusHistory.map((h, i) => (
                      <span key={i}>
                        <strong>{h.status}</strong> ({formatDate(h.updatedAt)})
                        {i < app.statusHistory.length - 1 ? ' →' : ''}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default StudentApplications;

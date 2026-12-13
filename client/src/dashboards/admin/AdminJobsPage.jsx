import { useState, useEffect } from 'react';
import { FiCheck, FiFlag, FiLayers, FiSearch, FiTrash2, FiX } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';

const AdminJobsPage = ({ reportedOnly = false }) => {
  const [jobs, setJobs] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadJobs = async (st = statusFilter, q = search) => {
    try {
      setLoading(true);
      const { data } = await api.get('/admin/jobs', {
        params: {
          ...(reportedOnly && { reportedOnly: 'true' }),
          ...(st !== 'all' && { status: st }),
          ...(q && { search: q }),
        },
      });
      setJobs(data.jobs || []);
    } catch {
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setStatusFilter('all');
    setSearch('');
    loadJobs('all', '');
  }, [reportedOnly]);

  const handleModeration = async (jobId, status) => {
    try {
      const { data } = await api.patch(`/admin/jobs/${jobId}/status`, { status });
      toast.success(data.message);
      setJobs((prev) => prev.map((j) => (j._id === jobId ? { ...j, status } : j)));
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDismissReports = async (jobId) => {
    try {
      await api.patch(`/admin/jobs/${jobId}/dismiss-reports`);
      toast.success('Reports dismissed');
      if (reportedOnly) {
        setJobs((prev) => prev.filter((j) => j._id !== jobId));
      } else {
        setJobs((prev) => prev.map((j) => (j._id === jobId ? { ...j, reports: [] } : j)));
      }
    } catch {
      toast.error('Failed to dismiss reports');
    }
  };

  const handleDelete = async (job) => {
    if (!window.confirm(`Delete "${job.title}" permanently?`)) return;
    try {
      await api.delete(`/admin/jobs/${job._id}`);
      toast.success('Job listing removed');
      setJobs((prev) => prev.filter((j) => j._id !== job._id));
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-1">
            {reportedOnly ? 'Reported Job Listings' : 'Manage & Moderate Jobs'}
          </h3>
          <p className="text-muted mb-0">
            {reportedOnly
              ? 'Review user-submitted reports and remove violating postings.'
              : 'Approve pending listings, reject spam, or delete inappropriate jobs.'}
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          {!reportedOnly && (
            <select
              className="form-select form-select-sm"
              style={{ width: 150 }}
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                loadJobs(e.target.value, search);
              }}
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadJobs(statusFilter, search);
            }}
            className="d-flex gap-2"
          >
            <div className="input-group input-group-sm">
              <span className="input-group-text bg-white">
                <FiSearch />
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="Search title or company..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button className="btn btn-primary-jobify btn-sm">Go</button>
          </form>
        </div>
      </div>

      {loading ? (
        <div className="jobify-card p-4">
          <div className="skeleton-box" style={{ height: 220 }} />
        </div>
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={reportedOnly ? FiFlag : FiLayers}
          title={reportedOnly ? 'No reported jobs right now' : 'No job listings found'}
          description={reportedOnly ? 'All clear! There are no flagged listings pending review.' : ''}
        />
      ) : (
        <div className="jobify-card overflow-hidden">
          <div className="table-responsive">
            <table className="table jobify-table mb-0">
              <thead>
                <tr>
                  <th>Job Title &amp; Company</th>
                  <th>Type</th>
                  <th>Posted</th>
                  <th>Status</th>
                  <th>Reports</th>
                  <th className="text-end">Moderation Actions</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job._id}>
                    <td>
                      <div className="fw-bold">{job.title}</div>
                      <small className="text-muted">
                        {job.companyName} &bull; {job.location}
                      </small>
                    </td>
                    <td>{job.jobType}</td>
                    <td>{formatDate(job.createdAt)}</td>
                    <td>
                      <StatusBadge status={job.status} />
                    </td>
                    <td>
                      {job.reports?.length > 0 ? (
                        <div>
                          <span className="badge rounded-pill badge-soft-danger">
                            {job.reports.length} Report(s)
                          </span>
                          <div className="small text-muted mt-1">
                            {job.reports[0]?.reason?.slice(0, 60)}
                          </div>
                        </div>
                      ) : (
                        <span className="text-muted small">None</span>
                      )}
                    </td>
                    <td className="text-end">
                      <div className="d-inline-flex gap-2">
                        {job.status !== 'approved' && (
                          <button
                            onClick={() => handleModeration(job._id, 'approved')}
                            className="btn btn-outline-success btn-sm"
                            title="Approve"
                          >
                            <FiCheck size={14} /> Approve
                          </button>
                        )}
                        {job.status !== 'rejected' && (
                          <button
                            onClick={() => handleModeration(job._id, 'rejected')}
                            className="btn btn-outline-warning btn-sm"
                            title="Reject"
                          >
                            <FiX size={14} /> Reject
                          </button>
                        )}
                        {job.reports?.length > 0 && (
                          <button
                            onClick={() => handleDismissReports(job._id)}
                            className="btn btn-light border btn-sm"
                          >
                            Dismiss
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(job)}
                          className="btn btn-outline-danger btn-sm"
                          title="Delete Listing"
                        >
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminJobsPage;

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiEdit2, FiPlus, FiPower, FiTrash2, FiUsers } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';

const RecruiterManageJobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('All');

  const loadJobs = async (type = filterType) => {
    try {
      setLoading(true);
      const { data } = await api.get('/jobs/recruiter/my-jobs', {
        params: type !== 'All' ? { jobType: type } : {},
      });
      setJobs(data.jobs || []);
    } catch {
      toast.error('Failed to load your job postings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const handleToggleActive = async (job) => {
    try {
      const { data } = await api.patch(`/jobs/${job._id}/toggle-active`);
      toast.success(data.message);
      setJobs((prev) => prev.map((j) => (j._id === job._id ? { ...j, isActive: !j.isActive } : j)));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update job status');
    }
  };

  const handleDelete = async (job) => {
    if (!window.confirm(`Delete "${job.title}" and all its applications?`)) return;
    try {
      await api.delete(`/jobs/${job._id}`);
      toast.success('Job listing deleted');
      setJobs((prev) => prev.filter((j) => j._id !== job._id));
    } catch {
      toast.error('Failed to delete job');
    }
  };

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-1">Manage Jobs &amp; Internships</h3>
          <p className="text-muted mb-0">Edit, activate/deactivate, or review your open postings.</p>
        </div>
        <div className="d-flex gap-2">
          <select
            className="form-select form-select-sm"
            style={{ width: 150 }}
            value={filterType}
            onChange={(e) => {
              setFilterType(e.target.value);
              loadJobs(e.target.value);
            }}
          >
            <option value="All">All Types</option>
            <option value="Job">Jobs</option>
            <option value="Internship">Internships</option>
          </select>
          <Link to="/recruiter/post-job" className="btn btn-primary-jobify btn-sm d-flex align-items-center gap-1">
            <FiPlus /> Post New
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="jobify-card p-4">
          <div className="skeleton-box" style={{ height: 200 }} />
        </div>
      ) : jobs.length === 0 ? (
        <EmptyState
          title="No job listings posted yet"
          description="Create your first job or internship listing to start receiving student applications."
          action={
            <Link to="/recruiter/post-job" className="btn btn-primary-jobify btn-sm">
              Post a Job
            </Link>
          }
        />
      ) : (
        <div className="jobify-card overflow-hidden">
          <div className="table-responsive">
            <table className="table jobify-table mb-0">
              <thead>
                <tr>
                  <th>Role Title</th>
                  <th>Type</th>
                  <th>Location</th>
                  <th>Applicants</th>
                  <th>Deadline</th>
                  <th>Moderation</th>
                  <th>Visibility</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job._id}>
                    <td>
                      <div className="fw-bold">{job.title}</div>
                      <small className="text-muted">{job.category}</small>
                    </td>
                    <td>{job.jobType}</td>
                    <td>{job.location}</td>
                    <td>
                      <Link to={`/recruiter/applications?jobId=${job._id}`} className="text-primary fw-semibold">
                        <FiUsers className="me-1" />
                        {job.applicantsCount || 0}
                      </Link>
                    </td>
                    <td>{formatDate(job.applicationDeadline)}</td>
                    <td>
                      <StatusBadge status={job.status} />
                    </td>
                    <td>
                      <StatusBadge status={job.isActive ? 'Active' : 'Inactive'} />
                    </td>
                    <td className="text-end">
                      <div className="d-inline-flex gap-2">
                        <Link
                          to={`/recruiter/edit-job/${job._id}`}
                          className="btn btn-light border btn-sm"
                          title="Edit"
                        >
                          <FiEdit2 size={14} />
                        </Link>
                        <button
                          onClick={() => handleToggleActive(job)}
                          className={`btn btn-sm border ${
                            job.isActive ? 'btn-outline-warning' : 'btn-outline-success'
                          }`}
                          title={job.isActive ? 'Deactivate' : 'Activate'}
                        >
                          <FiPower size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(job)}
                          className="btn btn-outline-danger btn-sm"
                          title="Delete"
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

export default RecruiterManageJobsPage;

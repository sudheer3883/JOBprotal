import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  FiCalendar,
  FiDownload,
  FiEye,
  FiInbox,
  FiSearch,
  FiX,
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import api, { resolveAssetUrl } from '../../services/api';
import { formatDate } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';

const STATUS_OPTIONS = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Selected',
  'Rejected',
];

const RecruiterApplicationsPage = () => {
  const [searchParams] = useSearchParams();
  const initialJobId = searchParams.get('jobId') || 'All';

  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [filters, setFilters] = useState({
    jobId: initialJobId,
    status: 'All',
    search: '',
  });
  const [loading, setLoading] = useState(true);

  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [interviewModalApp, setInterviewModalApp] = useState(null);
  const [interviewForm, setInterviewForm] = useState({
    date: '',
    time: '',
    mode: 'Video Call',
    linkOrLocation: '',
    notes: '',
  });

  const loadData = async (activeFilters = filters) => {
    try {
      setLoading(true);
      const [appsRes, jobsRes] = await Promise.all([
        api.get('/applications/recruiter', {
          params: {
            ...(activeFilters.jobId !== 'All' && { jobId: activeFilters.jobId }),
            ...(activeFilters.status !== 'All' && { status: activeFilters.status }),
            ...(activeFilters.search && { search: activeFilters.search }),
          },
        }),
        api.get('/jobs/recruiter/my-jobs'),
      ]);
      setApplications(appsRes.data.applications || []);
      setJobs(jobsRes.data.jobs || []);
    } catch {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStatusChange = async (appId, newStatus, extra = {}) => {
    try {
      const { data } = await api.patch(`/applications/${appId}/status`, {
        status: newStatus,
        ...extra,
      });
      toast.success(data.message);
      setApplications((prev) =>
        prev.map((a) => (a._id === appId ? { ...a, status: newStatus, ...extra } : a))
      );
    } catch (error) {
      toast.error(error.response?.data?.message || 'Status update failed');
    }
  };

  const openInterviewModal = (app) => {
    setInterviewModalApp(app);
    setInterviewForm({
      date: app.interviewDetails?.date || '',
      time: app.interviewDetails?.time || '',
      mode: app.interviewDetails?.mode || 'Video Call',
      linkOrLocation: app.interviewDetails?.linkOrLocation || '',
      notes: app.interviewDetails?.notes || '',
    });
  };

  const handleScheduleInterview = async (e) => {
    e.preventDefault();
    if (!interviewModalApp) return;
    await handleStatusChange(interviewModalApp._id, 'Interview Scheduled', {
      interviewDetails: interviewForm,
      note: `Interview scheduled on ${interviewForm.date} at ${interviewForm.time}`,
    });
    setInterviewModalApp(null);
  };

  return (
    <div>
      <div className="mb-4">
        <h3 className="fw-bold mb-1">Applications Pipeline</h3>
        <p className="text-muted mb-0">
          Review resumes, update candidate statuses, and schedule interviews.
        </p>
      </div>

      {/* Filters */}
      <div className="jobify-card p-3 mb-4">
        <div className="row g-2 align-items-center">
          <div className="col-md-4">
            <div className="input-group input-group-sm">
              <span className="input-group-text bg-white">
                <FiSearch className="text-muted" />
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="Search applicant name or email..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              />
            </div>
          </div>
          <div className="col-md-3">
            <select
              className="form-select form-select-sm"
              value={filters.jobId}
              onChange={(e) => {
                const updated = { ...filters, jobId: e.target.value };
                setFilters(updated);
                loadData(updated);
              }}
            >
              <option value="All">All Job Postings</option>
              {jobs.map((j) => (
                <option key={j._id} value={j._id}>
                  {j.title}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-3">
            <select
              className="form-select form-select-sm"
              value={filters.status}
              onChange={(e) => {
                const updated = { ...filters, status: e.target.value };
                setFilters(updated);
                loadData(updated);
              }}
            >
              <option value="All">All Statuses</option>
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-2 d-grid">
            <button className="btn btn-primary-jobify btn-sm" onClick={() => loadData(filters)}>
              Filter
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="jobify-card p-4">
          <div className="skeleton-box" style={{ height: 220 }} />
        </div>
      ) : applications.length === 0 ? (
        <EmptyState
          icon={FiInbox}
          title="No applications match your filters"
          description="When students apply to your postings, their resumes and profiles will appear here."
        />
      ) : (
        <div className="jobify-card overflow-hidden">
          <div className="table-responsive">
            <table className="table jobify-table mb-0">
              <thead>
                <tr>
                  <th>Candidate</th>
                  <th>Applied For</th>
                  <th>Applied Date</th>
                  <th>Resume</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app._id}>
                    <td>
                      <div className="fw-bold">{app.studentName}</div>
                      <small className="text-muted">{app.studentEmail}</small>
                    </td>
                    <td>
                      <div className="fw-medium">{app.job?.title}</div>
                      <small className="text-muted">{app.job?.jobType}</small>
                    </td>
                    <td>{formatDate(app.createdAt)}</td>
                    <td>
                      <a
                        href={resolveAssetUrl(app.resumeUrl)}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-soft-primary btn-sm d-inline-flex align-items-center gap-1"
                      >
                        <FiDownload size={13} /> PDF
                      </a>
                    </td>
                    <td>
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="text-end">
                      <div className="d-inline-flex align-items-center gap-2">
                        <button
                          className="btn btn-light border btn-sm"
                          onClick={() => setSelectedCandidate(app)}
                          title="View Candidate Profile"
                        >
                          <FiEye size={14} />
                        </button>
                        <button
                          className="btn btn-outline-primary btn-sm"
                          onClick={() => openInterviewModal(app)}
                          title="Schedule Interview"
                        >
                          <FiCalendar size={14} />
                        </button>
                        <select
                          className="form-select form-select-sm"
                          style={{ width: 155 }}
                          value={app.status}
                          onChange={(e) => handleStatusChange(app._id, e.target.value)}
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Candidate Profile Modal */}
      {selectedCandidate && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(15, 23, 42, 0.55)', zIndex: 1055 }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content border-0 rounded-4 shadow-lg">
              <div className="modal-header border-bottom px-4 py-3">
                <div>
                  <h5 className="modal-title fw-bold mb-0">{selectedCandidate.studentName}</h5>
                  <small className="text-muted">
                    {selectedCandidate.studentProfile?.headline || selectedCandidate.studentEmail}
                  </small>
                </div>
                <button className="btn btn-light rounded-circle p-2" onClick={() => setSelectedCandidate(null)}>
                  <FiX />
                </button>
              </div>
              <div className="modal-body p-4">
                <div className="row g-3 small mb-3">
                  <div className="col-md-6">
                    <strong>Email:</strong> {selectedCandidate.studentEmail}
                  </div>
                  <div className="col-md-6">
                    <strong>Phone:</strong> {selectedCandidate.studentPhone || 'Not provided'}
                  </div>
                  <div className="col-md-6">
                    <strong>Location:</strong> {selectedCandidate.studentProfile?.location || 'N/A'}
                  </div>
                  <div className="col-md-6">
                    <strong>Applied For:</strong> {selectedCandidate.job?.title}
                  </div>
                </div>

                {selectedCandidate.studentProfile?.aboutMe && (
                  <div className="mb-3">
                    <h6 className="fw-bold small">About Candidate</h6>
                    <p className="text-muted small mb-0">{selectedCandidate.studentProfile.aboutMe}</p>
                  </div>
                )}

                {selectedCandidate.coverLetter && (
                  <div className="mb-3 p-3 bg-light rounded-3">
                    <h6 className="fw-bold small">Cover Letter</h6>
                    <p className="text-muted small mb-0">{selectedCandidate.coverLetter}</p>
                  </div>
                )}

                {selectedCandidate.studentProfile?.skills?.length > 0 && (
                  <div className="mb-3">
                    <h6 className="fw-bold small">Skills</h6>
                    <div className="d-flex flex-wrap gap-2">
                      {selectedCandidate.studentProfile.skills.map((sk, idx) => (
                        <span key={idx} className="skill-chip">
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {selectedCandidate.studentProfile?.education?.length > 0 && (
                  <div className="mb-3">
                    <h6 className="fw-bold small">Education</h6>
                    {selectedCandidate.studentProfile.education.map((ed, i) => (
                      <div key={i} className="small text-muted">
                        <strong>{ed.degree}</strong> — {ed.institution} ({ed.startYear} - {ed.endYear})
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="modal-footer border-top px-4 py-3 d-flex justify-content-between">
                <a
                  href={resolveAssetUrl(selectedCandidate.resumeUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-soft-primary btn-sm"
                >
                  <FiDownload className="me-1" /> Download Resume PDF
                </a>
                <div className="d-flex gap-2">
                  <button
                    className="btn btn-success btn-sm"
                    onClick={() => {
                      handleStatusChange(selectedCandidate._id, 'Shortlisted');
                      setSelectedCandidate(null);
                    }}
                  >
                    Shortlist Candidate
                  </button>
                  <button
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => {
                      handleStatusChange(selectedCandidate._id, 'Rejected');
                      setSelectedCandidate(null);
                    }}
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Interview Modal */}
      {interviewModalApp && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(15, 23, 42, 0.55)', zIndex: 1055 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 rounded-4 shadow-lg">
              <div className="modal-header border-bottom px-4 py-3">
                <h5 className="modal-title fw-bold mb-0">
                  Schedule Interview — {interviewModalApp.studentName}
                </h5>
                <button className="btn btn-light rounded-circle p-2" onClick={() => setInterviewModalApp(null)}>
                  <FiX />
                </button>
              </div>
              <form onSubmit={handleScheduleInterview}>
                <div className="modal-body p-4">
                  <div className="row g-3">
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Interview Date *</label>
                      <input
                        type="date"
                        className="form-control"
                        value={interviewForm.date}
                        onChange={(e) => setInterviewForm({ ...interviewForm, date: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Time *</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g. 11:00 AM"
                        value={interviewForm.time}
                        onChange={(e) => setInterviewForm({ ...interviewForm, time: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold">Interview Mode</label>
                      <select
                        className="form-select"
                        value={interviewForm.mode}
                        onChange={(e) => setInterviewForm({ ...interviewForm, mode: e.target.value })}
                      >
                        <option value="Video Call">Video Call</option>
                        <option value="Phone">Phone</option>
                        <option value="In-Person">In-Person</option>
                        <option value="Technical Assessment">Technical Assessment</option>
                      </select>
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold">Meeting Link or Address *</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="https://meet.google.com/..."
                        value={interviewForm.linkOrLocation}
                        onChange={(e) =>
                          setInterviewForm({ ...interviewForm, linkOrLocation: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold">Notes for Candidate</label>
                      <textarea
                        rows="3"
                        className="form-control"
                        value={interviewForm.notes}
                        onChange={(e) => setInterviewForm({ ...interviewForm, notes: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
                <div className="modal-footer border-top px-4 py-3">
                  <button
                    type="button"
                    className="btn btn-outline-jobify"
                    onClick={() => setInterviewModalApp(null)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary-jobify">
                    Confirm &amp; Notify Candidate
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecruiterApplicationsPage;

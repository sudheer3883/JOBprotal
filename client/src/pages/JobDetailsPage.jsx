import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  FiArrowLeft,
  FiBookmark,
  FiBriefcase,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiDollarSign,
  FiFlag,
  FiGlobe,
  FiMapPin,
  FiUsers,
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import api, { resolveAssetUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDate, formatSalary, getInitials, timeAgo } from '../utils/formatters';
import ApplyModal from '../components/ApplyModal';
import ReportModal from '../components/ReportModal';
import JobCard from '../components/JobCard';

const JobDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [job, setJob] = useState(null);
  const [similarJobs, setSimilarJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);

  const loadJob = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/jobs/${id}`);
      setJob(data.job);
      setSimilarJobs(data.similarJobs || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to load listing');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJob();
    window.scrollTo(0, 0);
  }, [id]);

  const handleSaveToggle = async () => {
    if (!user) {
      toast.info('Please sign in to save listings');
      navigate('/login');
      return;
    }
    try {
      if (job.isSaved) {
        await api.delete(`/saved-jobs/${job._id}`);
        toast.success('Removed from saved jobs');
      } else {
        await api.post('/saved-jobs', { jobId: job._id });
        toast.success('Saved to your bookmarks');
      }
      setJob((prev) => ({ ...prev, isSaved: !prev.isSaved }));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update saved job');
    }
  };

  const handleApplyClick = () => {
    if (!user) {
      toast.info('Please sign in as a student to apply');
      navigate('/login');
      return;
    }
    if (user.role !== 'student') {
      toast.warning('Only student accounts can submit job applications');
      return;
    }
    setShowApplyModal(true);
  };

  if (loading) {
    return (
      <div className="container py-5">
        <div className="jobify-card p-5">
          <div className="skeleton-box mb-3" style={{ height: 34, width: '50%' }} />
          <div className="skeleton-box mb-4" style={{ height: 20, width: '30%' }} />
          <div className="skeleton-box" style={{ height: 220 }} />
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="container py-5 text-center">
        <h3 className="fw-bold">Opportunity Not Found</h3>
        <p className="text-muted">This listing may have been closed or removed.</p>
        <Link to="/jobs" className="btn btn-primary-jobify">
          Back to Jobs
        </Link>
      </div>
    );
  }

  const isInternship = job.jobType === 'Internship';

  return (
    <div className="py-5">
      <div className="container">
        <Link
          to={isInternship ? '/internships' : '/jobs'}
          className="d-inline-flex align-items-center gap-2 text-muted small fw-medium mb-4"
        >
          <FiArrowLeft /> Back to {isInternship ? 'Internships' : 'Jobs'}
        </Link>

        <div className="row g-4">
          {/* Main Details */}
          <div className="col-lg-8">
            <div className="jobify-card p-4 p-md-5 mb-4">
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
                <div className="d-flex align-items-center gap-3">
                  <div className="company-logo-box" style={{ width: 64, height: 64, fontSize: '1.3rem' }}>
                    {job.company?.logo ? (
                      <img src={resolveAssetUrl(job.company.logo)} alt={job.companyName} />
                    ) : (
                      getInitials(job.companyName)
                    )}
                  </div>
                  <div>
                    <div className="d-flex flex-wrap gap-2 mb-2">
                      <span className={`badge rounded-pill px-3 py-1 ${isInternship ? 'badge-soft-info' : 'badge-soft-primary'}`}>
                        {job.jobType}
                      </span>
                      <span className="badge rounded-pill px-3 py-1 badge-soft-slate">{job.workMode}</span>
                      <span className="badge rounded-pill px-3 py-1 badge-soft-slate">{job.category}</span>
                    </div>
                    <h2 className="fw-bold mb-1">{job.title}</h2>
                    <Link to={`/companies/${job.company?._id}`} className="text-primary fw-semibold">
                      {job.companyName}
                    </Link>
                  </div>
                </div>

                <div className="d-flex gap-2">
                  <button
                    onClick={handleSaveToggle}
                    className={`btn btn-sm px-3 py-2 rounded-3 ${
                      job.isSaved ? 'btn-soft-primary' : 'btn-outline-jobify'
                    }`}
                  >
                    <FiBookmark className="me-1" fill={job.isSaved ? 'currentColor' : 'none'} />
                    {job.isSaved ? 'Saved' : 'Save'}
                  </button>
                  {user && (
                    <button
                      onClick={() => setShowReportModal(true)}
                      className="btn btn-outline-jobify btn-sm px-3 py-2 text-muted"
                      title="Report listing"
                    >
                      <FiFlag />
                    </button>
                  )}
                </div>
              </div>

              <div className="row g-3 p-3 rounded-4 bg-light mb-4 small">
                <div className="col-6 col-md-3">
                  <div className="text-muted">Location</div>
                  <div className="fw-semibold d-flex align-items-center gap-1 mt-1">
                    <FiMapPin size={14} className="text-primary" /> {job.location}
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="text-muted">{isInternship ? 'Stipend' : 'Salary'}</div>
                  <div className="fw-semibold d-flex align-items-center gap-1 mt-1">
                    <FiDollarSign size={14} className="text-primary" />
                    {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency, job.salaryPeriod)}
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="text-muted">Experience</div>
                  <div className="fw-semibold d-flex align-items-center gap-1 mt-1">
                    <FiBriefcase size={14} className="text-primary" /> {job.experienceLevel}
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="text-muted">Deadline</div>
                  <div className="fw-semibold d-flex align-items-center gap-1 mt-1">
                    <FiCalendar size={14} className="text-primary" /> {formatDate(job.applicationDeadline)}
                  </div>
                </div>
              </div>

              <h5 className="fw-bold mb-3">Role Overview</h5>
              <p className="text-muted mb-4" style={{ whiteSpace: 'pre-line', lineHeight: 1.75 }}>
                {job.description}
              </p>

              {job.responsibilities?.length > 0 && (
                <>
                  <h5 className="fw-bold mb-3">Key Responsibilities</h5>
                  <ul className="d-flex flex-column gap-2 text-muted mb-4">
                    {job.responsibilities.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </>
              )}

              {job.requiredSkills?.length > 0 && (
                <>
                  <h5 className="fw-bold mb-3">Required Skills</h5>
                  <div className="d-flex flex-wrap gap-2 mb-4">
                    {job.requiredSkills.map((skill, idx) => (
                      <span key={idx} className="skill-chip px-3 py-2">
                        {skill}
                      </span>
                    ))}
                  </div>
                </>
              )}

              <div className="row g-3 border-top pt-4 small">
                <div className="col-sm-4">
                  <span className="text-muted d-block">Education</span>
                  <span className="fw-semibold">{job.education}</span>
                </div>
                <div className="col-sm-4">
                  <span className="text-muted d-block">Openings</span>
                  <span className="fw-semibold">{job.openings} Position(s)</span>
                </div>
                {job.duration && (
                  <div className="col-sm-4">
                    <span className="text-muted d-block">Duration</span>
                    <span className="fw-semibold">{job.duration}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="col-lg-4">
            <div className="jobify-card p-4 mb-4">
              {job.hasApplied ? (
                <div className="alert alert-success rounded-3 d-flex align-items-center gap-2 mb-3">
                  <FiCheckCircle size={20} />
                  <div>
                    <div className="fw-bold small">Application Submitted</div>
                    <div className="small">Status: {job.applicationStatus}</div>
                  </div>
                </div>
              ) : (
                <button onClick={handleApplyClick} className="btn btn-primary-jobify w-100 py-2 mb-3">
                  Apply Now
                </button>
              )}

              <div className="d-flex justify-content-between text-muted small pt-2 border-top">
                <span className="d-flex align-items-center gap-1">
                  <FiUsers size={14} /> {job.applicantsCount || 0} Applicants
                </span>
                <span className="d-flex align-items-center gap-1">
                  <FiClock size={14} /> Posted {timeAgo(job.createdAt)}
                </span>
              </div>
            </div>

            {job.company && (
              <div className="jobify-card p-4">
                <h6 className="fw-bold mb-3">About the Company</h6>
                <div className="d-flex align-items-center gap-3 mb-3">
                  <div className="company-logo-box">
                    {job.company.logo ? (
                      <img src={resolveAssetUrl(job.company.logo)} alt={job.company.name} />
                    ) : (
                      getInitials(job.company.name)
                    )}
                  </div>
                  <div>
                    <div className="fw-bold">{job.company.name}</div>
                    <div className="text-muted small">{job.company.industry}</div>
                  </div>
                </div>
                <p className="text-muted small mb-3">{job.company.description}</p>
                <div className="d-flex flex-column gap-2 small text-muted mb-3">
                  <span>Location: {job.company.location}</span>
                  <span>Company Size: {job.company.size} employees</span>
                  {job.company.website && (
                    <a
                      href={job.company.website}
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary d-inline-flex align-items-center gap-1"
                    >
                      <FiGlobe size={14} /> Visit Website
                    </a>
                  )}
                </div>
                <Link to={`/companies/${job.company._id}`} className="btn btn-outline-jobify btn-sm w-100">
                  View Company Profile
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Similar Jobs */}
        {similarJobs.length > 0 && (
          <div className="mt-5">
            <h4 className="fw-bold mb-4">Similar Opportunities</h4>
            <div className="row g-4">
              {similarJobs.map((sim) => (
                <div className="col-md-6 col-lg-3" key={sim._id}>
                  <JobCard job={sim} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <ApplyModal
        show={showApplyModal}
        onClose={() => setShowApplyModal(false)}
        job={job}
        onSuccess={loadJob}
      />
      <ReportModal
        show={showReportModal}
        onClose={() => setShowReportModal(false)}
        job={job}
      />
    </div>
  );
};

export default JobDetailsPage;

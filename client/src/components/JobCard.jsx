import { Link } from 'react-router-dom';
import {
  FiBookmark,
  FiClock,
  FiDollarSign,
  FiMapPin,
  FiBriefcase,
  FiCheckCircle,
} from 'react-icons/fi';
import { resolveAssetUrl } from '../services/api';
import { formatSalary, getInitials, timeAgo } from '../utils/formatters';

const JobCard = ({ job, onToggleSave, isSaving }) => {
  const detailsUrl = job.jobType === 'Internship' ? `/internships/${job._id}` : `/jobs/${job._id}`;
  const companyLogo = job.company?.logo;

  return (
    <div className="jobify-card jobify-card-hover p-4 h-100 d-flex flex-column justify-content-between">
      <div>
        <div className="d-flex justify-content-between align-items-start gap-3 mb-3">
          <div className="d-flex align-items-center gap-3 min-w-0">
            <div className="company-logo-box">
              {companyLogo ? (
                <img src={resolveAssetUrl(companyLogo)} alt={job.companyName} />
              ) : (
                getInitials(job.companyName)
              )}
            </div>
            <div className="min-w-0">
              <Link to={detailsUrl} className="fw-bold fs-6 text-dark d-block text-truncate">
                {job.title}
              </Link>
              <div className="text-muted small d-flex align-items-center gap-1">
                <span className="text-truncate">{job.companyName}</span>
                {job.company?.verified && (
                  <FiCheckCircle size={13} className="text-primary flex-shrink-0" title="Verified Company" />
                )}
              </div>
            </div>
          </div>

          {onToggleSave && (
            <button
              type="button"
              onClick={() => onToggleSave(job)}
              disabled={isSaving}
              className={`btn btn-sm rounded-circle p-2 border ${
                job.isSaved ? 'btn-soft-primary border-primary' : 'btn-light text-muted'
              }`}
              title={job.isSaved ? 'Remove from Saved' : 'Save Job'}
            >
              <FiBookmark size={15} fill={job.isSaved ? 'currentColor' : 'none'} />
            </button>
          )}
        </div>

        <div className="d-flex flex-wrap gap-2 mb-3">
          <span className={`badge rounded-pill px-2 py-1 ${job.jobType === 'Internship' ? 'badge-soft-info' : 'badge-soft-primary'}`}>
            {job.jobType}
          </span>
          <span className="badge rounded-pill px-2 py-1 badge-soft-slate">{job.workMode}</span>
          <span className="badge rounded-pill px-2 py-1 badge-soft-slate">{job.employmentType}</span>
          {job.hasApplied && (
            <span className="badge rounded-pill px-2 py-1 badge-soft-success">Applied</span>
          )}
        </div>

        <div className="d-flex flex-column gap-1 text-muted small mb-3">
          <span className="d-flex align-items-center gap-2">
            <FiMapPin size={14} className="flex-shrink-0" /> {job.location}
          </span>
          <span className="d-flex align-items-center gap-2">
            <FiDollarSign size={14} className="flex-shrink-0" />
            {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency, job.salaryPeriod)}
            {job.duration ? ` • ${job.duration}` : ''}
          </span>
          <span className="d-flex align-items-center gap-2">
            <FiBriefcase size={14} className="flex-shrink-0" /> {job.experienceLevel}
          </span>
        </div>

        {job.requiredSkills?.length > 0 && (
          <div className="d-flex flex-wrap gap-1 mb-3">
            {job.requiredSkills.slice(0, 4).map((skill, idx) => (
              <span key={idx} className="skill-chip">
                {skill}
              </span>
            ))}
            {job.requiredSkills.length > 4 && (
              <span className="skill-chip">+{job.requiredSkills.length - 4}</span>
            )}
          </div>
        )}
      </div>

      <div className="d-flex align-items-center justify-content-between pt-3 border-top mt-2">
        <span className="text-muted small d-flex align-items-center gap-1">
          <FiClock size={13} /> {timeAgo(job.createdAt)}
        </span>
        <Link to={detailsUrl} className="btn btn-soft-primary btn-sm px-3 py-1">
          View Details
        </Link>
      </div>
    </div>
  );
};

export default JobCard;

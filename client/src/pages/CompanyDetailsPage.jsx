import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiArrowLeft, FiCheckCircle, FiGlobe, FiMapPin, FiUsers } from 'react-icons/fi';
import api, { resolveAssetUrl } from '../services/api';
import { getInitials } from '../utils/formatters';
import JobCard from '../components/JobCard';
import EmptyState from '../components/EmptyState';

const CompanyDetailsPage = () => {
  const { id } = useParams();
  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);
        const { data } = await api.get(`/public/companies/${id}`);
        setCompany(data.company);
        setJobs(data.jobs || []);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="container py-5">
        <div className="jobify-card p-5">
          <div className="skeleton-box mb-3" style={{ height: 40, width: '40%' }} />
          <div className="skeleton-box" style={{ height: 140 }} />
        </div>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="container py-5 text-center">
        <h3>Company not found</h3>
        <Link to="/companies" className="btn btn-primary-jobify mt-3">
          Back to Companies
        </Link>
      </div>
    );
  }

  return (
    <div className="py-5">
      <div className="container">
        <Link to="/companies" className="d-inline-flex align-items-center gap-2 text-muted small mb-4">
          <FiArrowLeft /> All Companies
        </Link>

        <div className="jobify-card p-4 p-md-5 mb-5">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-4">
            <div className="d-flex align-items-center gap-4">
              <div className="company-logo-box" style={{ width: 76, height: 76, fontSize: '1.5rem' }}>
                {company.logo ? (
                  <img src={resolveAssetUrl(company.logo)} alt={company.name} />
                ) : (
                  getInitials(company.name)
                )}
              </div>
              <div>
                <h2 className="fw-bold mb-1 d-flex align-items-center gap-2">
                  {company.name}
                  {company.verified && <FiCheckCircle size={18} className="text-primary" />}
                </h2>
                <p className="text-muted mb-2">{company.industry}</p>
                <div className="d-flex flex-wrap gap-3 small text-muted">
                  <span className="d-flex align-items-center gap-1">
                    <FiMapPin size={14} /> {company.location}
                  </span>
                  <span className="d-flex align-items-center gap-1">
                    <FiUsers size={14} /> {company.size} employees
                  </span>
                  {company.foundedYear && <span>Founded {company.foundedYear}</span>}
                </div>
              </div>
            </div>

            {company.website && (
              <a
                href={company.website}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline-jobify d-inline-flex align-items-center gap-2"
              >
                <FiGlobe size={16} /> Company Website
              </a>
            )}
          </div>

          {company.description && (
            <div className="mt-4 pt-4 border-top">
              <h5 className="fw-bold mb-2">About {company.name}</h5>
              <p className="text-muted mb-0" style={{ lineHeight: 1.7 }}>
                {company.description}
              </p>
            </div>
          )}
        </div>

        <h4 className="fw-bold mb-4">Open Positions ({jobs.length})</h4>
        {jobs.length === 0 ? (
          <EmptyState
            title="No open roles right now"
            description="Check back later for new jobs and internships from this company."
          />
        ) : (
          <div className="row g-4">
            {jobs.map((job) => (
              <div className="col-md-6 col-lg-4" key={job._id}>
                <JobCard job={{ ...job, company }} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CompanyDetailsPage;

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiSearch, FiMapPin, FiUsers, FiCheckCircle, FiBriefcase } from 'react-icons/fi';
import api, { resolveAssetUrl } from '../services/api';
import { getInitials } from '../utils/formatters';
import { SkeletonList } from '../components/SkeletonCard';
import EmptyState from '../components/EmptyState';

const CompaniesPage = () => {
  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchCompanies = async (query = '') => {
    try {
      setLoading(true);
      const { data } = await api.get('/public/companies', {
        params: query ? { search: query } : {},
      });
      setCompanies(data.companies || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchCompanies(search);
  };

  return (
    <div className="py-5">
      <div className="container">
        <div className="row align-items-end g-3 mb-4">
          <div className="col-lg-7">
            <h2 className="fw-bold mb-1">Explore Top Hiring Companies</h2>
            <p className="text-muted mb-0">
              Discover verified employers, company culture, and live open positions.
            </p>
          </div>
          <div className="col-lg-5">
            <form onSubmit={handleSubmit} className="d-flex gap-2">
              <div className="input-group">
                <span className="input-group-text bg-white">
                  <FiSearch className="text-muted" />
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search company, industry, or city..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <button className="btn btn-primary-jobify px-4">Search</button>
            </form>
          </div>
        </div>

        {loading ? (
          <SkeletonList count={6} />
        ) : companies.length === 0 ? (
          <EmptyState
            icon={FiBriefcase}
            title="No companies found"
            description="Try searching with a different company name or industry."
            action={
              <button
                className="btn btn-primary-jobify btn-sm"
                onClick={() => {
                  setSearch('');
                  fetchCompanies('');
                }}
              >
                Show All Companies
              </button>
            }
          />
        ) : (
          <div className="row g-4">
            {companies.map((company) => (
              <div className="col-md-6 col-lg-4" key={company._id}>
                <div className="jobify-card jobify-card-hover p-4 h-100 d-flex flex-column justify-content-between">
                  <div>
                    <div className="d-flex align-items-center gap-3 mb-3">
                      <div className="company-logo-box" style={{ width: 56, height: 56 }}>
                        {company.logo ? (
                          <img src={resolveAssetUrl(company.logo)} alt={company.name} />
                        ) : (
                          getInitials(company.name)
                        )}
                      </div>
                      <div>
                        <h5 className="fw-bold mb-0 d-flex align-items-center gap-1">
                          {company.name}
                          {company.verified && <FiCheckCircle size={15} className="text-primary" />}
                        </h5>
                        <span className="text-muted small">{company.industry}</span>
                      </div>
                    </div>

                    <p className="text-muted small mb-3">
                      {company.description || 'Innovative employer actively hiring through Jobify.'}
                    </p>
                  </div>

                  <div>
                    <div className="d-flex flex-wrap gap-3 small text-muted mb-3">
                      <span className="d-flex align-items-center gap-1">
                        <FiMapPin size={14} /> {company.location}
                      </span>
                      <span className="d-flex align-items-center gap-1">
                        <FiUsers size={14} /> {company.size} employees
                      </span>
                    </div>
                    <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                      <span className="badge rounded-pill badge-soft-primary px-3 py-2">
                        {company.openPositions || 0} Open Roles
                      </span>
                      <Link to={`/companies/${company._id}`} className="btn btn-outline-jobify btn-sm">
                        View Jobs
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CompaniesPage;

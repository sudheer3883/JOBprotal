import { useState, useEffect, useCallback } from 'react';
import { FiSearch, FiMapPin, FiFilter, FiRotateCcw, FiBriefcase } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { JOB_CATEGORIES, EXPERIENCE_LEVELS, WORK_MODES } from '../utils/formatters';
import JobCard from './JobCard';
import { SkeletonList } from './SkeletonCard';
import EmptyState from './EmptyState';
import Pagination from './Pagination';

const JobSearchFilter = ({ fixedJobType = '', initialFilters = {}, title, subtitle }) => {
  const { user } = useAuth();
  const [filters, setFilters] = useState({
    search: initialFilters.search || '',
    company: initialFilters.company || '',
    location: initialFilters.location || '',
    category: initialFilters.category || 'All',
    jobType: fixedJobType || initialFilters.jobType || 'All',
    workMode: initialFilters.workMode || 'All',
    experienceLevel: initialFilters.experienceLevel || 'All',
    skills: initialFilters.skills || '',
    salaryMin: initialFilters.salaryMin || '',
    sort: 'latest',
  });

  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);

  const fetchJobs = useCallback(
    async (page = 1, activeFilters = filters) => {
      try {
        setLoading(true);
        const params = {
          page,
          limit: 9,
          sort: activeFilters.sort,
        };
        if (activeFilters.search) params.search = activeFilters.search;
        if (activeFilters.company) params.company = activeFilters.company;
        if (activeFilters.location) params.location = activeFilters.location;
        if (activeFilters.category !== 'All') params.category = activeFilters.category;
        if (fixedJobType) {
          params.jobType = fixedJobType;
        } else if (activeFilters.jobType !== 'All') {
          params.jobType = activeFilters.jobType;
        }
        if (activeFilters.workMode !== 'All') params.workMode = activeFilters.workMode;
        if (activeFilters.experienceLevel !== 'All') params.experienceLevel = activeFilters.experienceLevel;
        if (activeFilters.skills) params.skills = activeFilters.skills;
        if (activeFilters.salaryMin) params.salaryMin = activeFilters.salaryMin;

        const { data } = await api.get('/jobs', { params });
        setJobs(data.jobs || []);
        setPagination(data.pagination || { total: 0, page: 1, totalPages: 1 });
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to load listings');
      } finally {
        setLoading(false);
      }
    },
    [fixedJobType]
  );

  useEffect(() => {
    fetchJobs(1, filters);
  }, []);

  const handleChange = (key, value) => {
    const updated = { ...filters, [key]: value };
    setFilters(updated);
    if (['category', 'jobType', 'workMode', 'experienceLevel', 'sort'].includes(key)) {
      fetchJobs(1, updated);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchJobs(1, filters);
  };

  const handleReset = () => {
    const resetState = {
      search: '',
      company: '',
      location: '',
      category: 'All',
      jobType: fixedJobType || 'All',
      workMode: 'All',
      experienceLevel: 'All',
      skills: '',
      salaryMin: '',
      sort: 'latest',
    };
    setFilters(resetState);
    fetchJobs(1, resetState);
  };

  const handleToggleSave = async (job) => {
    if (!user) {
      toast.info('Please sign in to save jobs');
      return;
    }
    try {
      setSavingId(job._id);
      if (job.isSaved) {
        await api.delete(`/saved-jobs/${job._id}`);
        toast.success('Removed from saved jobs');
      } else {
        await api.post('/saved-jobs', { jobId: job._id });
        toast.success('Saved to your bookmarks');
      }
      setJobs((prev) =>
        prev.map((item) => (item._id === job._id ? { ...item, isSaved: !item.isSaved } : item))
      );
    } catch (error) {
      toast.error(error.response?.data?.message || 'Action failed');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div>
      {(title || subtitle) && (
        <div className="mb-4">
          {title && <h2 className="fw-bold mb-1">{title}</h2>}
          {subtitle && <p className="text-muted mb-0">{subtitle}</p>}
        </div>
      )}

      {/* Search Bar */}
      <form onSubmit={handleSearchSubmit} className="jobify-card p-3 mb-4">
        <div className="row g-2 align-items-center">
          <div className="col-lg-4 col-md-6">
            <div className="input-group">
              <span className="input-group-text bg-transparent border-end-0 text-muted">
                <FiSearch />
              </span>
              <input
                type="text"
                className="form-control border-start-0"
                placeholder="Job title, keyword, or skill..."
                value={filters.search}
                onChange={(e) => handleChange('search', e.target.value)}
              />
            </div>
          </div>
          <div className="col-lg-3 col-md-6">
            <div className="input-group">
              <span className="input-group-text bg-transparent border-end-0 text-muted">
                <FiMapPin />
              </span>
              <input
                type="text"
                className="form-control border-start-0"
                placeholder="Location (e.g. Remote, NY)"
                value={filters.location}
                onChange={(e) => handleChange('location', e.target.value)}
              />
            </div>
          </div>
          <div className="col-lg-3 col-md-6">
            <select
              className="form-select"
              value={filters.category}
              onChange={(e) => handleChange('category', e.target.value)}
            >
              <option value="All">All Categories</option>
              {JOB_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div className="col-lg-2 col-md-6 d-grid">
            <button type="submit" className="btn btn-primary-jobify">
              Search
            </button>
          </div>
        </div>
      </form>

      <div className="row g-4">
        {/* Sidebar Filters */}
        <div className="col-lg-3">
          <div className="jobify-card p-4 sticky-lg-top" style={{ top: 88 }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0 d-flex align-items-center gap-2">
                <FiFilter size={16} className="text-primary" /> Filters
              </h6>
              <button
                type="button"
                className="btn btn-link btn-sm text-decoration-none p-0 text-muted d-flex align-items-center gap-1"
                onClick={handleReset}
              >
                <FiRotateCcw size={13} /> Reset
              </button>
            </div>

            {!fixedJobType && (
              <div className="mb-3">
                <label className="form-label small fw-semibold">Listing Type</label>
                <select
                  className="form-select form-select-sm"
                  value={filters.jobType}
                  onChange={(e) => handleChange('jobType', e.target.value)}
                >
                  <option value="All">Jobs &amp; Internships</option>
                  <option value="Job">Full-Time / Jobs</option>
                  <option value="Internship">Internships</option>
                </select>
              </div>
            )}

            <div className="mb-3">
              <label className="form-label small fw-semibold">Work Mode</label>
              <select
                className="form-select form-select-sm"
                value={filters.workMode}
                onChange={(e) => handleChange('workMode', e.target.value)}
              >
                <option value="All">All Work Modes</option>
                {WORK_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Experience Level</label>
              <select
                className="form-select form-select-sm"
                value={filters.experienceLevel}
                onChange={(e) => handleChange('experienceLevel', e.target.value)}
              >
                <option value="All">All Experience Levels</option>
                {EXPERIENCE_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Company Name</label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="e.g. TechNova"
                value={filters.company}
                onChange={(e) => handleChange('company', e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Skills (comma separated)</label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="React, Python, Figma"
                value={filters.skills}
                onChange={(e) => handleChange('skills', e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Minimum Salary</label>
              <input
                type="number"
                className="form-control form-control-sm"
                placeholder="e.g. 60000"
                value={filters.salaryMin}
                onChange={(e) => handleChange('salaryMin', e.target.value)}
              />
            </div>

            <button
              type="button"
              onClick={() => fetchJobs(1, filters)}
              className="btn btn-soft-primary w-100 btn-sm py-2"
            >
              Apply Filters
            </button>
          </div>
        </div>

        {/* Results */}
        <div className="col-lg-9">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <span className="text-muted small">
              Showing <strong>{jobs.length}</strong> of <strong>{pagination.total}</strong> opportunities
            </span>
            <div className="d-flex align-items-center gap-2">
              <span className="text-muted small">Sort by:</span>
              <select
                className="form-select form-select-sm"
                style={{ width: 170 }}
                value={filters.sort}
                onChange={(e) => handleChange('sort', e.target.value)}
              >
                <option value="latest">Latest Posted</option>
                <option value="salary_high">Highest Salary</option>
                <option value="applicants">Most Popular</option>
              </select>
            </div>
          </div>

          {loading ? (
            <SkeletonList count={6} colClass="col-md-6" />
          ) : jobs.length === 0 ? (
            <EmptyState
              icon={FiBriefcase}
              title="No matching opportunities found"
              description="Try broadening your search terms, clearing location filters, or checking another category."
              action={
                <button className="btn btn-primary-jobify btn-sm" onClick={handleReset}>
                  Clear All Filters
                </button>
              }
            />
          ) : (
            <>
              <div className="row g-4">
                {jobs.map((job) => (
                  <div className="col-md-6" key={job._id}>
                    <JobCard
                      job={job}
                      onToggleSave={handleToggleSave}
                      isSaving={savingId === job._id}
                    />
                  </div>
                ))}
              </div>
              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onPageChange={(p) => fetchJobs(p, filters)}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobSearchFilter;

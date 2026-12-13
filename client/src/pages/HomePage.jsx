import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiSearch,
  FiMapPin,
  FiBriefcase,
  FiCode,
  FiBarChart2,
  FiPenTool,
  FiCloud,
  FiTrendingUp,
  FiShield,
  FiLayers,
  FiArrowRight,
  FiCheckCircle,
  FiStar,
  FiUsers,
  FiUser,
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import api, { resolveAssetUrl } from '../services/api';
import { JOB_CATEGORIES, getInitials } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';
import JobCard from '../components/JobCard';
import { SkeletonList } from '../components/SkeletonCard';

const CATEGORY_ICONS = {
  'Software Engineering': FiCode,
  'Data Science': FiBarChart2,
  'UI/UX Design': FiPenTool,
  'DevOps & Cloud': FiCloud,
  'Marketing & Growth': FiTrendingUp,
  Cybersecurity: FiShield,
  'Product Management': FiLayers,
};

const HomePage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('All');

  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [internships, setInternships] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [platformStats, setPlatformStats] = useState({
    totalJobs: 0,
    totalInternships: 0,
    totalCompanies: 0,
    totalCandidates: 0,
  });
  const [categoryCounts, setCategoryCounts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        setLoading(true);
        const [jobsRes, internsRes, compRes, statsRes] = await Promise.all([
          api.get('/jobs', { params: { jobType: 'Job', limit: 6 } }),
          api.get('/jobs', { params: { jobType: 'Internship', limit: 3 } }),
          api.get('/public/companies'),
          api.get('/public/stats'),
        ]);
        setFeaturedJobs(jobsRes.data.jobs || []);
        setInternships(internsRes.data.jobs || []);
        setCompanies((compRes.data.companies || []).slice(0, 6));
        setPlatformStats(statsRes.data.stats || {});
        setCategoryCounts(statsRes.data.categories || []);
      } catch {
        // Fallback quietly on home load
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set('search', searchTerm.trim());
    if (location.trim()) params.set('location', location.trim());
    if (category && category !== 'All') params.set('category', category);
    navigate(`/jobs?${params.toString()}`);
  };

  const handleToggleSave = async (job) => {
    if (!user) {
      toast.info('Please sign in to save jobs');
      navigate('/auth/student');
      return;
    }
    try {
      if (job.isSaved) {
        await api.delete(`/saved-jobs/${job._id}`);
        toast.success('Removed from saved jobs');
      } else {
        await api.post('/saved-jobs', { jobId: job._id });
        toast.success('Job saved!');
      }
      const toggle = (list) =>
        list.map((item) => (item._id === job._id ? { ...item, isSaved: !item.isSaved } : item));
      setFeaturedJobs(toggle);
      setInternships(toggle);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to update saved job');
    }
  };

  const getCountForCategory = (catName) => {
    const found = categoryCounts.find((c) => c.name === catName);
    return found ? found.count : 0;
  };

  return (
    <div>
      {/* Hero Section matching Screenshot 3 (Centered Atmospheric Skyline + Blue-Orange) */}
      <section className="hero-section py-5">
        <div className="container py-4 py-lg-5 text-center">
          <div className="row justify-content-center">
            <div className="col-lg-10">
              <div className="hero-badge-dark mb-3">
                <span
                  className="rounded-circle"
                  style={{ width: 7, height: 7, backgroundColor: '#22C55E', display: 'inline-block' }}
                />
                <span style={{ color: '#FB923C' }}>JOBIFY</span>
                <span>&bull; Career &amp; Internship Portal</span>
              </div>

              <h1 className="display-4 fw-bold mb-3" style={{ lineHeight: 1.12 }}>
                Find Your Dream Job.
                <br />
                <span className="hero-headline-orange">Build Your Future.</span>
              </h1>

              <p className="mx-auto mb-4" style={{ maxWidth: 620, color: '#CBD5E1', lineHeight: 1.7 }}>
                Discover verified jobs and paid internships in seconds. Jobify connects ambitious students with top companies and tracks your hiring progress in real time.
              </p>

              {/* Primary CTA Buttons (Student Register / Login first + Recruiter + Admin) */}
              <div className="d-flex flex-wrap justify-content-center gap-3 mb-4">
                <Link
                  to="/register"
                  className="btn btn-orange-gradient px-4 py-2 d-inline-flex align-items-center gap-2"
                >
                  Student Register / Login <FiArrowRight size={16} />
                </Link>
                <Link
                  to="/auth/recruiter"
                  className="btn hero-glass-btn d-inline-flex align-items-center gap-2"
                >
                  <FiBriefcase size={15} className="text-orange" /> Recruiter Portal
                </Link>
                <Link
                  to="/auth/admin"
                  className="btn hero-glass-btn d-inline-flex align-items-center gap-2"
                >
                  <FiShield size={15} className="text-info" /> Admin Login
                </Link>
              </div>

              {/* Search Bar */}
              <form onSubmit={handleHeroSearch} className="hero-search-box mx-auto mb-4" style={{ maxWidth: 880 }}>
                <div className="row g-2 align-items-center">
                  <div className="col-md-4 d-flex align-items-center px-3">
                    <FiSearch className="text-muted me-2 flex-shrink-0" size={17} />
                    <input
                      type="text"
                      className="form-control px-1"
                      placeholder="Job title, skills, or keyword"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <div className="col-md-auto d-none d-md-flex">
                    <div className="hero-divider" />
                  </div>
                  <div className="col-md-3 d-flex align-items-center px-3">
                    <FiMapPin className="text-muted me-2 flex-shrink-0" size={17} />
                    <input
                      type="text"
                      className="form-control px-1"
                      placeholder="City or Remote"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                    />
                  </div>
                  <div className="col-md-auto d-none d-md-flex">
                    <div className="hero-divider" />
                  </div>
                  <div className="col-md-3 px-3">
                    <select
                      className="form-select px-1"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                    >
                      <option value="All">All Categories</option>
                      {JOB_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md d-grid">
                    <button type="submit" className="btn btn-primary-jobify py-2 px-3">
                      Find Jobs
                    </button>
                  </div>
                </div>
              </form>

              {/* Bottom Hero Feature Pills matching Screenshot 3 */}
              <div className="d-flex flex-wrap justify-content-center gap-3">
                <span className="hero-feature-pill">
                  <span
                    className="rounded-pill"
                    style={{ width: 16, height: 6, backgroundColor: '#F97316', display: 'inline-block' }}
                  />
                  Student &bull; Recruiter &bull; Admin Portals
                </span>
                <span className="hero-feature-pill">
                  <FiCheckCircle size={13} style={{ color: '#FB923C' }} /> PDF Resume Upload
                  <span>&bull;</span>
                  <FiCheckCircle size={13} style={{ color: '#60A5FA' }} /> Live Status Tracking
                  <span>&bull;</span>
                  <FiCheckCircle size={13} style={{ color: '#4ADE80' }} /> Verified Employers
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vibrant Royal Blue Full-Width Stats Strip matching Screenshot 3 */}
      <section className="stats-banner-blue py-4">
        <div className="container">
          <div className="row g-3 text-center">
            <div className="col-6 col-md-3">
              <div className="p-2">
                <h2 className="fw-bold text-white mb-1">{platformStats.totalJobs}+</h2>
                <p className="mb-0 small" style={{ color: 'rgba(255,255,255,0.82)' }}>
                  Live Full-Time Jobs
                </p>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-2">
                <h2 className="fw-bold mb-1" style={{ color: '#FED7AA' }}>
                  {platformStats.totalInternships}+
                </h2>
                <p className="mb-0 small" style={{ color: 'rgba(255,255,255,0.82)' }}>
                  Active Internships
                </p>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-2">
                <h2 className="fw-bold text-white mb-1">{platformStats.totalCompanies}+</h2>
                <p className="mb-0 small" style={{ color: 'rgba(255,255,255,0.82)' }}>
                  Verified Companies
                </p>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-2">
                <h2 className="fw-bold mb-1" style={{ color: '#FED7AA' }}>
                  {platformStats.totalCandidates}+
                </h2>
                <p className="mb-0 small" style={{ color: 'rgba(255,255,255,0.82)' }}>
                  Registered Students
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Horizontal Step Cards matching Screenshot 1 ("How Jobify Works") */}
      <section className="py-5">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="display-6 fw-bold mb-2">How the Jobify Portal Works</h2>
            <p className="text-muted mx-auto mb-0" style={{ maxWidth: 620 }}>
              A systematic, transparent hiring workflow connecting students, recruiters, and platform moderators in real time.
            </p>
          </div>

          <div className="row justify-content-center">
            <div className="col-lg-10 d-flex flex-column gap-3">
              {[
                {
                  num: '01',
                  numBg: '#EEF2FF',
                  numColor: '#4F46E5',
                  title: 'Student Registration & Smart Profile',
                  tag: 'STUDENT INTAKE',
                  tagBg: '#F3E8FF',
                  tagColor: '#7E22CE',
                  sub: 'Build your portfolio, add skills & upload your PDF resume once',
                  desc: 'Students create a verified profile with education, skills, GitHub/LinkedIn links, and upload their PDF resume for instant one-click applications.',
                },
                {
                  num: '02',
                  numBg: '#FFF7ED',
                  numColor: '#EA580C',
                  title: 'Recruiter Hiring & Interview Scheduling',
                  tag: 'TALENT PIPELINE',
                  tagBg: '#FEE2E2',
                  tagColor: '#DC2626',
                  sub: 'Post jobs or internships, review resumes & shortlist candidates quickly',
                  desc: 'Employers publish detailed openings, filter applicants by skills, download resumes, update statuses, and send live interview schedules with automatic alerts.',
                },
                {
                  num: '03',
                  numBg: '#E0F2FE',
                  numColor: '#0284C7',
                  title: 'Real-Time Notifications & Admin Moderation',
                  tag: 'AUTOMATED TRACKING',
                  tagBg: '#E0F2FE',
                  tagColor: '#0369A1',
                  sub: 'Every application, shortlist, and verified listing stays synchronized',
                  desc: 'Candidates track live application milestones in their dashboard while administrators verify companies, approve listings, and keep the portal spam-free.',
                },
              ].map((step) => (
                <div className="step-row-card d-flex align-items-start gap-4" key={step.num}>
                  <div
                    className="step-num-badge"
                    style={{ backgroundColor: step.numBg, color: step.numColor }}
                  >
                    {step.num}
                  </div>
                  <div className="flex-grow-1">
                    <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                      <h5 className="fw-bold mb-0">{step.title}</h5>
                      <span
                        className="badge rounded-pill px-2 py-1"
                        style={{ backgroundColor: step.tagBg, color: step.tagColor, fontSize: '0.68rem', letterSpacing: '0.04em' }}
                      >
                        {step.tag}
                      </span>
                    </div>
                    <div className="fw-semibold small mb-2" style={{ color: 'var(--primary)' }}>
                      {step.sub}
                    </div>
                    <p className="text-muted small mb-0" style={{ lineHeight: 1.65 }}>
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Browse by Category */}
      <section className="py-5 bg-white border-top border-bottom">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-4">
            <div>
              <h2 className="fw-bold mb-1">Browse by Category</h2>
              <p className="text-muted mb-0">Discover specialized roles tailored to your expertise</p>
            </div>
            <Link to="/jobs" className="btn btn-outline-jobify btn-sm d-inline-flex align-items-center gap-2">
              All Categories <FiArrowRight size={15} />
            </Link>
          </div>

          <div className="row g-3">
            {JOB_CATEGORIES.slice(0, 6).map((cat, idx) => {
              const Icon = CATEGORY_ICONS[cat] || FiBriefcase;
              const isOrange = idx % 2 === 1;
              return (
                <div className="col-6 col-md-4 col-lg-2" key={cat}>
                  <Link
                    to={`/jobs?category=${encodeURIComponent(cat)}`}
                    className="jobify-card jobify-card-hover p-3 d-block h-100 text-center"
                  >
                    <div
                      className="d-inline-flex align-items-center justify-content-center rounded-3 mb-2"
                      style={{
                        width: 44,
                        height: 44,
                        backgroundColor: isOrange ? 'var(--accent-soft)' : 'var(--primary-soft)',
                        color: isOrange ? 'var(--accent)' : 'var(--primary)',
                      }}
                    >
                      <Icon size={20} />
                    </div>
                    <h6 className="fw-bold small mb-1">{cat}</h6>
                    <span className="text-muted" style={{ fontSize: '0.78rem' }}>
                      {getCountForCategory(cat)} open roles
                    </span>
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="py-5">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-4">
            <div>
              <h2 className="fw-bold mb-1">Featured Jobs</h2>
              <p className="text-muted mb-0">Hand-picked career opportunities from top employers</p>
            </div>
            <Link to="/jobs" className="btn btn-soft-primary btn-sm px-3 py-2 d-inline-flex align-items-center gap-2">
              Explore All Jobs <FiArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <SkeletonList count={3} colClass="col-md-6 col-lg-4" />
          ) : (
            <div className="row g-4">
              {featuredJobs.map((job) => (
                <div className="col-md-6 col-lg-4" key={job._id}>
                  <JobCard job={job} onToggleSave={handleToggleSave} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Latest Internships */}
      <section className="py-5 bg-white border-top border-bottom">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-4">
            <div>
              <h2 className="fw-bold mb-1">Latest Internships</h2>
              <p className="text-muted mb-0">Kickstart your career with paid, mentor-led internships</p>
            </div>
            <Link to="/internships" className="btn btn-soft-orange btn-sm px-3 py-2 d-inline-flex align-items-center gap-2">
              View All Internships <FiArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <SkeletonList count={3} colClass="col-md-6 col-lg-4" />
          ) : (
            <div className="row g-4">
              {internships.map((intern) => (
                <div className="col-md-6 col-lg-4" key={intern._id}>
                  <JobCard job={intern} onToggleSave={handleToggleSave} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Popular Companies */}
      <section className="py-5">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-4">
            <div>
              <h2 className="fw-bold mb-1">Popular Companies Hiring</h2>
              <p className="text-muted mb-0">Join forward-thinking teams building modern products</p>
            </div>
            <Link to="/companies" className="btn btn-outline-jobify btn-sm d-inline-flex align-items-center gap-2">
              All Companies <FiArrowRight size={15} />
            </Link>
          </div>

          <div className="row g-4">
            {companies.map((company) => (
              <div className="col-md-6 col-lg-4" key={company._id}>
                <Link to={`/companies/${company._id}`} className="jobify-card jobify-card-hover p-4 d-block h-100">
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <div className="company-logo-box">
                      {company.logo ? (
                        <img src={resolveAssetUrl(company.logo)} alt={company.name} />
                      ) : (
                        getInitials(company.name)
                      )}
                    </div>
                    <div>
                      <h6 className="fw-bold mb-0 d-flex align-items-center gap-1">
                        {company.name}
                        {company.verified && <FiCheckCircle size={14} className="text-primary" />}
                      </h6>
                      <span className="text-muted small">{company.industry}</span>
                    </div>
                  </div>
                  <p className="text-muted small mb-3" style={{ minHeight: 40 }}>
                    {company.description?.slice(0, 100)}
                    {company.description?.length > 100 ? '...' : ''}
                  </p>
                  <div className="d-flex justify-content-between align-items-center small pt-2 border-top">
                    <span className="text-muted">{company.location}</span>
                    <span className="badge rounded-pill badge-soft-primary px-3 py-1">
                      {company.openPositions || 0} Open Roles
                    </span>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-5 bg-white border-top border-bottom">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="fw-bold mb-2">Trusted by Students &amp; Hiring Teams</h2>
            <p className="text-muted mb-0">Real stories from candidates and recruiters using Jobify</p>
          </div>
          <div className="row g-4">
            {[
              {
                quote:
                  'Jobify helped me land my React engineering internship within two weeks. Tracking interview updates in the dashboard kept me organized.',
                author: 'Aarav Mehta',
                role: 'CS Student & Web Intern',
              },
              {
                quote:
                  'Filtering applicants by skills and scheduling interviews directly from the recruiter workspace cut our hiring cycle in half.',
                author: 'Sarah Jenkins',
                role: 'Head of Engineering Talent, TechNova Cloud',
              },
              {
                quote:
                  'Clean interface, verified companies, and zero clutter. I found my first product design role right after graduation.',
                author: 'Maya Patel',
                role: 'Product Designer',
              },
            ].map((t, idx) => (
              <div className="col-md-4" key={idx}>
                <div className="jobify-card p-4 h-100 d-flex flex-column justify-content-between">
                  <div>
                    <div className="d-flex gap-1 text-warning mb-3">
                      {Array.from({ length: 5 }).map((_, s) => (
                        <FiStar key={s} size={15} fill="currentColor" />
                      ))}
                    </div>
                    <p className="text-dark small mb-4" style={{ lineHeight: 1.7 }}>
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </div>
                  <div className="d-flex align-items-center gap-2 pt-3 border-top">
                    <div
                      className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold"
                      style={{
                        width: 38,
                        height: 38,
                        background: idx === 1 ? 'var(--accent)' : 'var(--primary)',
                        fontSize: '0.8rem',
                      }}
                    >
                      {getInitials(t.author)}
                    </div>
                    <div>
                      <div className="fw-bold small">{t.author}</div>
                      <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                        {t.role}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-5">
        <div className="container">
          <div
            className="rounded-4 p-4 p-md-5 text-white d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-4"
            style={{
              background: 'linear-gradient(135deg, #1E3A8A 0%, #254EDB 100%)',
              borderBottom: '4px solid var(--accent)',
            }}
          >
            <div>
              <h2 className="fw-bold text-white mb-2">Ready to take the next step in your career?</h2>
              <p className="mb-0" style={{ color: '#DBEAFE' }}>
                Choose your Student, Recruiter, or Admin portal to get started right away.
              </p>
            </div>
            <div className="d-flex flex-wrap gap-2 flex-shrink-0">
              <Link to="/auth/student" className="btn btn-orange-gradient px-4 py-2">
                <FiUser className="me-2" /> Student Portal
              </Link>
              <Link to="/auth/recruiter" className="btn btn-outline-light fw-semibold px-4 py-2 rounded-3">
                <FiUsers className="me-2" /> Recruiter Portal
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;

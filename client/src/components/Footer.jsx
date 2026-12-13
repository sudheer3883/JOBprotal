import { Link } from 'react-router-dom';
import { FiBriefcase, FiMail, FiMapPin, FiPhone } from 'react-icons/fi';

const Footer = () => {
  return (
    <footer className="jobify-footer pt-5 pb-4 mt-auto">
      <div className="container">
        <div className="row g-4 pb-4 border-bottom border-secondary border-opacity-25">
          <div className="col-lg-4 col-md-6">
            <Link to="/" className="d-inline-flex align-items-center gap-2 text-white fw-bold fs-4 brand-font mb-3">
              <span
                className="d-inline-flex align-items-center justify-content-center rounded-3 text-white"
                style={{ width: 36, height: 36, background: 'linear-gradient(135deg, #1D4ED8 0%, #F97316 100%)' }}
              >
                <FiBriefcase size={18} />
              </span>
              <span>
                Job<span style={{ color: 'var(--accent)' }}>ify</span>
              </span>
            </Link>
            <p className="text-secondary small mb-3" style={{ maxWidth: 320, lineHeight: 1.7 }}>
              Connecting ambitious students and experienced professionals with verified recruiters and fast-growing companies worldwide.
            </p>
            <div className="d-flex flex-column gap-1 small text-secondary">
              <span className="d-flex align-items-center gap-2">
                <FiMail size={14} /> support@jobify-portal.com
              </span>
              <span className="d-flex align-items-center gap-2">
                <FiPhone size={14} /> +1 (415) 890-4210
              </span>
              <span className="d-flex align-items-center gap-2">
                <FiMapPin size={14} /> San Francisco, CA
              </span>
            </div>
          </div>

          <div className="col-lg-2 col-md-3 col-6">
            <h6 className="text-white fw-semibold mb-3">For Candidates</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 small">
              <li><Link to="/jobs">Browse Jobs</Link></li>
              <li><Link to="/internships">Internships</Link></li>
              <li><Link to="/companies">Explore Companies</Link></li>
              <li><Link to="/register">Create Profile</Link></li>
            </ul>
          </div>

          <div className="col-lg-2 col-md-3 col-6">
            <h6 className="text-white fw-semibold mb-3">For Recruiters</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 small">
              <li><Link to="/auth/recruiter">Recruiter Portal</Link></li>
              <li><Link to="/recruiter/post-job">Post a Job</Link></li>
              <li><Link to="/recruiter/candidates">Browse Candidates</Link></li>
              <li><Link to="/recruiter/analytics">Hiring Analytics</Link></li>
            </ul>
          </div>

          <div className="col-lg-4 col-md-6">
            <h6 className="text-white fw-semibold mb-3">Resources &amp; Portals</h6>
            <div className="row g-2 small">
              <div className="col-6">
                <ul className="list-unstyled d-flex flex-column gap-2">
                  <li><Link to="/about">About Jobify</Link></li>
                  <li><Link to="/faq">Help &amp; FAQ</Link></li>
                  <li><Link to="/contact">Contact Us</Link></li>
                </ul>
              </div>
              <div className="col-6">
                <ul className="list-unstyled d-flex flex-column gap-2">
                  <li><Link to="/auth/student">Student Portal</Link></li>
                  <li><Link to="/auth/admin">Admin Login</Link></li>
                  <li><Link to="/jobs?workMode=Remote">Remote Roles</Link></li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center pt-3 gap-2 small text-secondary">
          <span>&copy; {new Date().getFullYear()} Jobify Career Portal. All rights reserved.</span>
          <span>Built with the MERN Stack</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

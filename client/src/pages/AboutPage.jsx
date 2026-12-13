import { Link } from 'react-router-dom';
import { FiCheckCircle, FiTarget, FiUsers, FiZap } from 'react-icons/fi';

const AboutPage = () => {
  return (
    <div className="py-5">
      <div className="container">
        <div className="row align-items-center g-5 mb-5">
          <div className="col-lg-7">
            <span className="hero-badge mb-3">About Jobify</span>
            <h1 className="display-5 fw-bold mb-3">
              Bridging ambitious talent with high-growth companies.
            </h1>
            <p className="text-muted lead mb-4">
              Jobify is a modern career and internship ecosystem built to eliminate noisy job boards and make hiring transparent, fast, and merit-driven.
            </p>
            <div className="d-flex flex-wrap gap-3">
              <Link to="/jobs" className="btn btn-primary-jobify px-4">
                Explore Opportunities
              </Link>
              <Link to="/contact" className="btn btn-outline-jobify px-4">
                Partner With Us
              </Link>
            </div>
          </div>
          <div className="col-lg-5">
            <div className="jobify-card p-4">
              <h5 className="fw-bold mb-3">Why Teams &amp; Students Choose Jobify</h5>
              <ul className="list-unstyled d-flex flex-column gap-3 mb-0">
                {[
                  'Verified companies and moderated job listings',
                  'Dedicated Student, Recruiter, and Admin workspaces',
                  'Real-time application tracking & interview scheduling',
                  'One-click PDF resume management and skill matching',
                ].map((point, idx) => (
                  <li key={idx} className="d-flex align-items-start gap-2">
                    <FiCheckCircle className="text-success mt-1 flex-shrink-0" />
                    <span className="small text-dark">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="row g-4">
          {[
            {
              icon: FiTarget,
              title: 'Our Mission',
              desc: 'Empower every student and early-career builder with clear visibility into internships and full-time roles.',
            },
            {
              icon: FiZap,
              title: 'Fast Hiring Workflows',
              desc: 'Give recruiters clean candidate pipelines, instant resume previews, and structured interview scheduling.',
            },
            {
              icon: FiUsers,
              title: 'Built on Trust',
              desc: 'Every listing can be moderated and verified so candidates spend time on genuine opportunities.',
            },
          ].map((card, idx) => {
            const Icon = card.icon;
            return (
              <div className="col-md-4" key={idx}>
                <div className="jobify-card p-4 h-100">
                  <div
                    className="d-inline-flex align-items-center justify-content-center rounded-3 mb-3"
                    style={{ width: 48, height: 48, backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }}
                  >
                    <Icon size={22} />
                  </div>
                  <h5 className="fw-bold mb-2">{card.title}</h5>
                  <p className="text-muted small mb-0">{card.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default AboutPage;

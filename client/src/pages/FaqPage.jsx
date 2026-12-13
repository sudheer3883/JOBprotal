import { useState } from 'react';
import { FiChevronDown, FiChevronUp, FiHelpCircle } from 'react-icons/fi';

const FAQ_DATA = [
  {
    q: 'Is Jobify free for students and job seekers?',
    a: 'Yes! Creating a candidate profile, uploading your PDF resume, bookmarking roles, and applying to jobs and internships is 100% free.',
  },
  {
    q: 'How do I upload or replace my resume?',
    a: 'Sign in to your Student Dashboard and open "Resume Management" in the sidebar. You can upload, preview, replace, or delete your PDF resume at any time.',
  },
  {
    q: 'How can I track my application status?',
    a: 'Every application appears in "My Applications" with live status badges (Applied, Under Review, Shortlisted, Interview Scheduled, Selected, or Rejected) along with interview details and instant notifications.',
  },
  {
    q: 'How do recruiters post jobs and internships?',
    a: 'Register as a Recruiter, complete your Company Profile, and click "Post a Job" in your Recruiter Dashboard. You can manage, edit, activate, or deactivate listings anytime.',
  },
  {
    q: 'Can I withdraw an application after submitting?',
    a: 'Yes. Go to Student Dashboard > My Applications and click Withdraw on any active application.',
  },
  {
    q: 'How does Jobify verify job listings?',
    a: 'Our Admin moderation team reviews company profiles and reported listings to keep Jobify spam-free and trustworthy.',
  },
];

const FaqPage = () => {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="py-5">
      <div className="container">
        <div className="text-center mb-5">
          <span className="hero-badge mb-2">
            <FiHelpCircle size={15} /> Help Center
          </span>
          <h2 className="fw-bold mb-2">Frequently Asked Questions</h2>
          <p className="text-muted mx-auto" style={{ maxWidth: 540 }}>
            Everything you need to know about applying for jobs, managing resumes, and hiring on Jobify.
          </p>
        </div>

        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="d-flex flex-column gap-3">
              {FAQ_DATA.map((item, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div key={idx} className="jobify-card overflow-hidden">
                    <button
                      type="button"
                      className="btn w-100 text-start p-4 d-flex justify-content-between align-items-center fw-bold border-0 bg-white"
                      onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    >
                      <span>{item.q}</span>
                      {isOpen ? <FiChevronUp className="text-primary" /> : <FiChevronDown className="text-muted" />}
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 text-muted small" style={{ lineHeight: 1.7 }}>
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FaqPage;

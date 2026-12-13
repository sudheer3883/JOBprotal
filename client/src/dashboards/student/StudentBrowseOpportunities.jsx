import JobSearchFilter from '../../components/JobSearchFilter';

export const StudentBrowseJobs = () => (
  <JobSearchFilter
    fixedJobType="Job"
    title="Browse Full-Time Jobs"
    subtitle="Search, bookmark, and apply to verified opportunities directly from your workspace."
  />
);

export const StudentBrowseInternships = () => (
  <JobSearchFilter
    fixedJobType="Internship"
    title="Browse Internships"
    subtitle="Explore paid internships tailored for students and fresh graduates."
  />
);

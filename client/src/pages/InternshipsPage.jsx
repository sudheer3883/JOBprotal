import { useSearchParams } from 'react-router-dom';
import JobSearchFilter from '../components/JobSearchFilter';

const InternshipsPage = () => {
  const [searchParams] = useSearchParams();

  const initialFilters = {
    search: searchParams.get('search') || '',
    location: searchParams.get('location') || '',
    category: searchParams.get('category') || 'All',
    workMode: searchParams.get('workMode') || 'All',
  };

  return (
    <div className="py-5">
      <div className="container">
        <JobSearchFilter
          fixedJobType="Internship"
          initialFilters={initialFilters}
          title="Browse Internships"
          subtitle="Gain real-world experience with paid, mentor-guided internships for students and freshers."
        />
      </div>
    </div>
  );
};

export default InternshipsPage;

import { useSearchParams } from 'react-router-dom';
import JobSearchFilter from '../components/JobSearchFilter';

const JobsPage = () => {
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
          initialFilters={initialFilters}
          title="Browse Jobs & Opportunities"
          subtitle="Filter verified full-time, part-time, remote, and hybrid roles across top companies."
        />
      </div>
    </div>
  );
};

export default JobsPage;

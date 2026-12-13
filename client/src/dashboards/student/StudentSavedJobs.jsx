import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiBookmark } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../../services/api';
import JobCard from '../../components/JobCard';
import { SkeletonList } from '../../components/SkeletonCard';
import EmptyState from '../../components/EmptyState';

const StudentSavedJobs = () => {
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadSaved = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/saved-jobs');
      setSavedJobs(data.savedJobs || []);
    } catch {
      toast.error('Failed to load saved jobs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSaved();
  }, []);

  const handleRemove = async (job) => {
    try {
      await api.delete(`/saved-jobs/${job._id}`);
      toast.success('Removed from saved jobs');
      setSavedJobs((prev) => prev.filter((item) => item.job._id !== job._id));
    } catch {
      toast.error('Failed to remove saved job');
    }
  };

  return (
    <div>
      <div className="mb-4">
        <h3 className="fw-bold mb-1">Saved Jobs &amp; Internships</h3>
        <p className="text-muted mb-0">Quickly revisit opportunities you bookmarked for later.</p>
      </div>

      {loading ? (
        <SkeletonList count={4} colClass="col-md-6" />
      ) : savedJobs.length === 0 ? (
        <EmptyState
          icon={FiBookmark}
          title="No saved jobs yet"
          description="Bookmark interesting jobs or internships while browsing to find them easily here."
          action={
            <Link to="/student/jobs" className="btn btn-primary-jobify btn-sm">
              Explore Jobs
            </Link>
          }
        />
      ) : (
        <div className="row g-4">
          {savedJobs.map((item) => (
            <div className="col-md-6 col-xl-4" key={item._id}>
              <JobCard job={{ ...item.job, isSaved: true }} onToggleSave={handleRemove} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentSavedJobs;

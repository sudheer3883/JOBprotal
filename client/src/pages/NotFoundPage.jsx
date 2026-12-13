import { Link } from 'react-router-dom';
import { FiHome, FiSearch } from 'react-icons/fi';

const NotFoundPage = () => {
  return (
    <div className="py-5 my-5">
      <div className="container text-center">
        <div className="display-1 fw-bold mb-2" style={{ color: 'var(--primary)' }}>
          404
        </div>
        <h2 className="fw-bold mb-3">Page Not Found</h2>
        <p className="text-muted mb-4 mx-auto" style={{ maxWidth: 440 }}>
          The page you&apos;re looking for doesn&apos;t exist or may have been moved. Let&apos;s get you back on track.
        </p>
        <div className="d-flex justify-content-center gap-2">
          <Link to="/" className="btn btn-primary-jobify px-4 d-inline-flex align-items-center gap-2">
            <FiHome size={16} /> Back Home
          </Link>
          <Link to="/jobs" className="btn btn-outline-jobify px-4 d-inline-flex align-items-center gap-2">
            <FiSearch size={16} /> Browse Jobs
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;

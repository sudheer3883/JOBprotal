import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiBriefcase,
  FiUsers,
  FiCheckCircle,
  FiCalendar,
  FiPlus,
  FiEye,
} from 'react-icons/fi';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { formatDate } from '../../utils/formatters';

const RecruiterOverview = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        const res = await api.get('/recruiters/dashboard');
        setData(res.data);
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="row g-4">
        {[1, 2, 3, 4].map((i) => (
          <div className="col-sm-6 col-xl-3" key={i}>
            <div className="jobify-card p-4">
              <div className="skeleton-box" style={{ height: 70 }} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  const stats = data?.stats || {};

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-1">Recruiter Overview</h3>
          <p className="text-muted mb-0">
            Welcome back, {user?.name}. Manage open requisitions and evaluate candidates.
          </p>
        </div>
        <Link to="/recruiter/post-job" className="btn btn-primary-jobify d-flex align-items-center gap-2">
          <FiPlus size={16} /> Post a Job / Internship
        </Link>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Active Listings"
            value={stats.activeJobs}
            icon={FiBriefcase}
            color="#1D4ED8"
            bg="#EFF6FF"
            subtitle={`${stats.totalJobs || 0} total posted`}
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Total Applicants"
            value={stats.totalApplications}
            icon={FiUsers}
            color="#0284C7"
            bg="#E0F2FE"
            subtitle={`${stats.totalViews || 0} listing views`}
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Shortlisted / Selected"
            value={stats.shortlistedCount}
            icon={FiCheckCircle}
            color="#16A34A"
            bg="#DCFCE7"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Interviews Scheduled"
            value={stats.interviewsScheduled}
            icon={FiCalendar}
            color="#D97706"
            bg="#FEF3C7"
          />
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="jobify-card p-4 h-100">
            <h5 className="fw-bold mb-3">Applicants per Job Posting</h5>
            <div style={{ width: '100%', height: 290 }}>
              <ResponsiveContainer>
                <BarChart data={data?.appsPerJobChart || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" stroke="#64748B" fontSize={12} />
                  <YAxis allowDecimals={false} stroke="#64748B" fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="applicants" name="Applicants" fill="#1D4ED8" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="jobify-card p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">Recent Applicants</h5>
              <Link to="/recruiter/applications" className="small text-primary fw-semibold">
                View All
              </Link>
            </div>
            {data?.recentApplications?.length ? (
              <div className="d-flex flex-column gap-3">
                {data.recentApplications.map((app) => (
                  <div key={app._id} className="p-3 bg-light rounded-3 d-flex justify-content-between align-items-center gap-2">
                    <div className="min-w-0">
                      <div className="fw-semibold small text-truncate">{app.studentName}</div>
                      <div className="text-muted text-truncate" style={{ fontSize: '0.76rem' }}>
                        {app.job?.title} &bull; {formatDate(app.createdAt)}
                      </div>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted small">No applications received yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Jobs Quick Table */}
      <div className="jobify-card p-4 mt-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="fw-bold mb-0">Your Recent Job Listings</h5>
          <Link to="/recruiter/manage-jobs" className="small text-primary fw-semibold">
            Manage All
          </Link>
        </div>
        <div className="table-responsive">
          <table className="table jobify-table mb-0">
            <thead>
              <tr>
                <th>Title</th>
                <th>Type</th>
                <th>Location</th>
                <th>Applicants</th>
                <th>Views</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {(data?.recentJobs || []).map((job) => (
                <tr key={job._id}>
                  <td className="fw-semibold">{job.title}</td>
                  <td>{job.jobType}</td>
                  <td>{job.location}</td>
                  <td>{job.applicantsCount || 0}</td>
                  <td>
                    <FiEye className="me-1 text-muted" size={14} />
                    {job.viewsCount || 0}
                  </td>
                  <td>
                    <StatusBadge status={job.isActive ? 'Active' : 'Inactive'} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default RecruiterOverview;

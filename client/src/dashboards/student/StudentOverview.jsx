import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiBriefcase,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiArrowRight,
  FiUserCheck,
} from 'react-icons/fi';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/StatCard';
import JobCard from '../../components/JobCard';
import StatusBadge from '../../components/StatusBadge';
import { formatDate } from '../../utils/formatters';

const StudentOverview = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const res = await api.get('/students/dashboard');
        setData(res.data);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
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
          <h3 className="fw-bold mb-1">Welcome back, {user?.name?.split(' ')[0]}</h3>
          <p className="text-muted mb-0">
            Track your applications, interview schedule, and personalized recommendations.
          </p>
        </div>
        <div className="d-flex align-items-center gap-2">
          <Link to="/student/profile" className="btn btn-outline-jobify btn-sm d-flex align-items-center gap-2">
            <FiUserCheck size={15} /> Profile {data?.profileCompleteness || 0}% Complete
          </Link>
          <Link to="/student/jobs" className="btn btn-primary-jobify btn-sm">
            Find Jobs
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="row g-4 mb-4">
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Total Applications"
            value={stats.totalApplications}
            icon={FiBriefcase}
            color="#1D4ED8"
            bg="#EFF6FF"
            subtitle={`${stats.savedJobsCount || 0} saved bookmarks`}
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Pending Review"
            value={stats.pendingApplications}
            icon={FiClock}
            color="#D97706"
            bg="#FEF3C7"
            subtitle="Applied & Under Review"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Shortlisted / Interviews"
            value={stats.shortlistedApplications}
            icon={FiCheckCircle}
            color="#16A34A"
            bg="#DCFCE7"
            subtitle="Active shortlist progress"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Rejected"
            value={stats.rejectedApplications}
            icon={FiXCircle}
            color="#DC2626"
            bg="#FEE2E2"
            subtitle="Keep applying!"
          />
        </div>
      </div>

      <div className="row g-4 mb-4">
        {/* Application Activity Chart */}
        <div className="col-lg-7">
          <div className="jobify-card p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">Application Activity (Last 6 Months)</h5>
            </div>
            <div style={{ width: '100%', height: 270 }}>
              <ResponsiveContainer>
                <AreaChart data={data?.activityChart || []}>
                  <defs>
                    <linearGradient id="appsGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1D4ED8" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#1D4ED8" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="month" stroke="#64748B" fontSize={12} />
                  <YAxis allowDecimals={false} stroke="#64748B" fontSize={12} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="applications"
                    name="Applications"
                    stroke="#1D4ED8"
                    strokeWidth={2.5}
                    fill="url(#appsGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="shortlisted"
                    name="Shortlisted"
                    stroke="#F97316"
                    strokeWidth={2.5}
                    fillOpacity={0}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Recent Applications */}
        <div className="col-lg-5">
          <div className="jobify-card p-4 h-100 d-flex flex-column justify-content-between">
            <div>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold mb-0">Recent Applications</h5>
                <Link to="/student/applications" className="small text-primary fw-semibold">
                  View All
                </Link>
              </div>
              {data?.recentApplications?.length ? (
                <div className="d-flex flex-column gap-3">
                  {data.recentApplications.map((app) => (
                    <div key={app._id} className="p-3 bg-light rounded-3 d-flex justify-content-between align-items-center gap-2">
                      <div className="min-w-0">
                        <div className="fw-semibold small text-truncate">{app.job?.title || 'Job Listing'}</div>
                        <div className="text-muted" style={{ fontSize: '0.76rem' }}>
                          {app.job?.companyName} &bull; {formatDate(app.createdAt)}
                        </div>
                      </div>
                      <StatusBadge status={app.status} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted small">You haven&apos;t applied to any roles yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 className="fw-bold mb-0">Recommended For Your Skills</h5>
        <Link to="/student/jobs" className="small text-primary fw-semibold d-flex align-items-center gap-1">
          Browse More <FiArrowRight size={14} />
        </Link>
      </div>
      <div className="row g-4">
        {(data?.recommendations || []).map((job) => (
          <div className="col-md-6 col-xl-3" key={job._id}>
            <JobCard job={job} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default StudentOverview;

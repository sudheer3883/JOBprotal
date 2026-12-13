import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiUsers,
  FiUserCheck,
  FiBriefcase,
  FiFileText,
  FiFlag,
  FiClock,
} from 'react-icons/fi';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  AreaChart,
  Area,
} from 'recharts';
import api from '../../services/api';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { formatDate } from '../../utils/formatters';

const AdminOverview = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        const res = await api.get('/admin/dashboard');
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
          <h3 className="fw-bold mb-1">Platform Analytics &amp; Control</h3>
          <p className="text-muted mb-0">
            Real-time overview of students, recruiters, companies, and moderated listings.
          </p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/admin/jobs" className="btn btn-outline-jobify btn-sm d-flex align-items-center gap-1">
            <FiClock /> Pending Approvals ({stats.pendingJobs || 0})
          </Link>
          <Link to="/admin/reports" className="btn btn-primary-jobify btn-sm d-flex align-items-center gap-1">
            <FiFlag /> Reported Jobs ({stats.reportedJobs || 0})
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="row g-4 mb-4">
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Total Students"
            value={stats.totalStudents}
            icon={FiUsers}
            color="#1D4ED8"
            bg="#EFF6FF"
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Total Recruiters"
            value={stats.totalRecruiters}
            icon={FiUserCheck}
            color="#0284C7"
            bg="#E0F2FE"
            subtitle={`${stats.totalCompanies || 0} registered companies`}
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Total Jobs"
            value={stats.totalJobs}
            icon={FiBriefcase}
            color="#16A34A"
            bg="#DCFCE7"
            subtitle={`${stats.approvedJobs || 0} live active`}
          />
        </div>
        <div className="col-sm-6 col-xl-3">
          <StatCard
            title="Total Applications"
            value={stats.totalApplications}
            icon={FiFileText}
            color="#D97706"
            bg="#FEF3C7"
            subtitle={`${stats.unreadContacts || 0} contact messages`}
          />
        </div>
      </div>

      {/* Charts */}
      <div className="row g-4 mb-4">
        <div className="col-lg-6">
          <div className="jobify-card p-4 h-100">
            <h5 className="fw-bold mb-3">Jobs by Category</h5>
            <div style={{ width: '100%', height: 280 }}>
              <ResponsiveContainer>
                <BarChart data={data?.categoryChart || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="category" stroke="#64748B" fontSize={11} />
                  <YAxis allowDecimals={false} stroke="#64748B" fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="count" name="Job Listings" fill="#1D4ED8" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="jobify-card p-4 h-100">
            <h5 className="fw-bold mb-3">Monthly Application Activity</h5>
            <div style={{ width: '100%', height: 280 }}>
              <ResponsiveContainer>
                <AreaChart data={data?.monthlyChart || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="month" stroke="#64748B" fontSize={12} />
                  <YAxis allowDecimals={false} stroke="#64748B" fontSize={12} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="applications"
                    name="Applications"
                    stroke="#F97316"
                    fill="#FFF7ED"
                    strokeWidth={2.5}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Users & Recent Jobs */}
      <div className="row g-4">
        <div className="col-lg-6">
          <div className="jobify-card p-4 h-100">
            <h5 className="fw-bold mb-3">Recently Joined Users</h5>
            <div className="table-responsive">
              <table className="table jobify-table mb-0">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Role</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {(data?.recentUsers || []).map((u) => (
                    <tr key={u._id}>
                      <td>
                        <div className="fw-semibold">{u.name}</div>
                        <small className="text-muted">{u.email}</small>
                      </td>
                      <td className="text-capitalize">{u.role}</td>
                      <td>{formatDate(u.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="jobify-card p-4 h-100">
            <h5 className="fw-bold mb-3">Latest Job Submissions</h5>
            <div className="table-responsive">
              <table className="table jobify-table mb-0">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Company</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(data?.recentJobs || []).map((j) => (
                    <tr key={j._id}>
                      <td className="fw-semibold">{j.title}</td>
                      <td>{j.companyName}</td>
                      <td>
                        <StatusBadge status={j.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOverview;

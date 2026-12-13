import { useState, useEffect } from 'react';
import { FiPower, FiSearch, FiTrash2, FiUsers } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';

const AdminUsersPage = ({ role = 'student', title = 'Manage Students' }) => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadUsers = async (query = search) => {
    try {
      setLoading(true);
      const { data } = await api.get('/admin/users', {
        params: { role, ...(query && { search: query }) },
      });
      setUsers(data.users || []);
    } catch {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setSearch('');
    loadUsers('');
  }, [role]);

  const handleToggleStatus = async (user) => {
    try {
      const { data } = await api.patch(`/admin/users/${user._id}/status`);
      toast.success(data.message);
      setUsers((prev) => prev.map((u) => (u._id === user._id ? { ...u, isActive: !u.isActive } : u)));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Action failed');
    }
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`Permanently delete ${user.name} (${user.email}) and all associated data?`)) {
      return;
    }
    try {
      await api.delete(`/admin/users/${user._id}`);
      toast.success('User deleted');
      setUsers((prev) => prev.filter((u) => u._id !== user._id));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-1">{title}</h3>
          <p className="text-muted mb-0">Review accounts, toggle access, or remove spam accounts.</p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadUsers(search);
          }}
          className="d-flex gap-2"
        >
          <div className="input-group input-group-sm">
            <span className="input-group-text bg-white">
              <FiSearch />
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Search name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button className="btn btn-primary-jobify btn-sm">Search</button>
        </form>
      </div>

      {loading ? (
        <div className="jobify-card p-4">
          <div className="skeleton-box" style={{ height: 200 }} />
        </div>
      ) : users.length === 0 ? (
        <EmptyState icon={FiUsers} title="No accounts found" />
      ) : (
        <div className="jobify-card overflow-hidden">
          <div className="table-responsive">
            <table className="table jobify-table mb-0">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <div className="fw-bold">{u.name}</div>
                      <small className="text-muted">{u.email}</small>
                    </td>
                    <td className="text-capitalize">{u.role}</td>
                    <td>{formatDate(u.createdAt)}</td>
                    <td>
                      <StatusBadge status={u.isActive ? 'Active' : 'Inactive'} />
                    </td>
                    <td className="text-end">
                      <div className="d-inline-flex gap-2">
                        <button
                          onClick={() => handleToggleStatus(u)}
                          className={`btn btn-sm border ${
                            u.isActive ? 'btn-outline-warning' : 'btn-outline-success'
                          }`}
                          title={u.isActive ? 'Deactivate' : 'Activate'}
                        >
                          <FiPower size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(u)}
                          className="btn btn-outline-danger btn-sm"
                          title="Delete User"
                        >
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsersPage;

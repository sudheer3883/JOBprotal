import { useState, useEffect } from 'react';
import { FiBriefcase, FiCheckCircle, FiSearch, FiShield } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api, { resolveAssetUrl } from '../../services/api';
import { getInitials } from '../../utils/formatters';
import EmptyState from '../../components/EmptyState';

const AdminCompaniesPage = () => {
  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadCompanies = async (q = search) => {
    try {
      setLoading(true);
      const { data } = await api.get('/admin/companies', {
        params: q ? { search: q } : {},
      });
      setCompanies(data.companies || []);
    } catch {
      toast.error('Failed to load companies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCompanies();
  }, []);

  const handleToggleVerify = async (company) => {
    try {
      const { data } = await api.patch(`/admin/companies/${company._id}/verify`);
      toast.success(data.message);
      setCompanies((prev) =>
        prev.map((c) => (c._id === company._id ? { ...c, verified: !c.verified } : c))
      );
    } catch {
      toast.error('Verification toggle failed');
    }
  };

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-1">Manage Companies</h3>
          <p className="text-muted mb-0">Verify hiring organizations and monitor posted job counts.</p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadCompanies(search);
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
              placeholder="Search companies..."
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
      ) : companies.length === 0 ? (
        <EmptyState icon={FiBriefcase} title="No companies found" />
      ) : (
        <div className="jobify-card overflow-hidden">
          <div className="table-responsive">
            <table className="table jobify-table mb-0">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Industry</th>
                  <th>Owner / Recruiter</th>
                  <th>Jobs Posted</th>
                  <th>Verification</th>
                  <th className="text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {companies.map((c) => (
                  <tr key={c._id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <div className="company-logo-box" style={{ width: 38, height: 38, fontSize: '0.85rem' }}>
                          {c.logo ? <img src={resolveAssetUrl(c.logo)} alt={c.name} /> : getInitials(c.name)}
                        </div>
                        <div>
                          <div className="fw-bold">{c.name}</div>
                          <small className="text-muted">{c.location}</small>
                        </div>
                      </div>
                    </td>
                    <td>{c.industry}</td>
                    <td>
                      <div>{c.owner?.name || 'N/A'}</div>
                      <small className="text-muted">{c.owner?.email}</small>
                    </td>
                    <td>{c.totalJobs || 0}</td>
                    <td>
                      {c.verified ? (
                        <span className="badge rounded-pill badge-soft-success px-3 py-1">
                          <FiCheckCircle className="me-1" /> Verified
                        </span>
                      ) : (
                        <span className="badge rounded-pill badge-soft-warning px-3 py-1">Unverified</span>
                      )}
                    </td>
                    <td className="text-end">
                      <button
                        onClick={() => handleToggleVerify(c)}
                        className={`btn btn-sm ${
                          c.verified ? 'btn-outline-secondary' : 'btn-soft-primary'
                        }`}
                      >
                        <FiShield className="me-1" />
                        {c.verified ? 'Unverify' : 'Verify'}
                      </button>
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

export default AdminCompaniesPage;

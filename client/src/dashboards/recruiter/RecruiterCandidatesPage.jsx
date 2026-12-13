import { useState, useEffect } from 'react';
import { FiDownload, FiExternalLink, FiSearch, FiUsers } from 'react-icons/fi';
import api, { resolveAssetUrl } from '../../services/api';
import { getInitials } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';

const RecruiterCandidatesPage = () => {
  const [candidates, setCandidates] = useState([]);
  const [search, setSearch] = useState('');
  const [skill, setSkill] = useState('');
  const [loading, setLoading] = useState(true);

  const loadCandidates = async (q = search, sk = skill) => {
    try {
      setLoading(true);
      const { data } = await api.get('/recruiters/candidates', {
        params: {
          ...(q && { search: q }),
          ...(sk && { skill: sk }),
        },
      });
      setCandidates(data.candidates || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCandidates();
  }, []);

  const handleFilter = (e) => {
    e.preventDefault();
    loadCandidates(search, skill);
  };

  return (
    <div>
      <div className="mb-4">
        <h3 className="fw-bold mb-1">Candidate Directory</h3>
        <p className="text-muted mb-0">
          Search across all applicants by name, role, or technical skills.
        </p>
      </div>

      <form onSubmit={handleFilter} className="jobify-card p-3 mb-4">
        <div className="row g-2">
          <div className="col-md-5">
            <div className="input-group input-group-sm">
              <span className="input-group-text bg-white">
                <FiSearch className="text-muted" />
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="Search by candidate name or job..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-5">
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Filter by skill (e.g. React, Python)"
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
            />
          </div>
          <div className="col-md-2 d-grid">
            <button className="btn btn-primary-jobify btn-sm">Search</button>
          </div>
        </div>
      </form>

      {loading ? (
        <div className="jobify-card p-4">
          <div className="skeleton-box" style={{ height: 180 }} />
        </div>
      ) : candidates.length === 0 ? (
        <EmptyState
          icon={FiUsers}
          title="No candidates found"
          description="Applicants who apply to your open jobs will be listed here."
        />
      ) : (
        <div className="row g-4">
          {candidates.map((cand) => (
            <div className="col-md-6 col-xl-4" key={cand.applicationId}>
              <div className="jobify-card p-4 h-100 d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                    <div className="d-flex align-items-center gap-3">
                      <div className="company-logo-box rounded-circle">
                        {cand.profile?.profilePicture ? (
                          <img src={resolveAssetUrl(cand.profile.profilePicture)} alt={cand.studentName} />
                        ) : (
                          getInitials(cand.studentName)
                        )}
                      </div>
                      <div>
                        <h6 className="fw-bold mb-0">{cand.studentName}</h6>
                        <small className="text-muted">{cand.studentEmail}</small>
                      </div>
                    </div>
                    <StatusBadge status={cand.status} />
                  </div>

                  <p className="small fw-medium text-primary mb-2">Applied for: {cand.jobTitle}</p>
                  {cand.profile?.headline && (
                    <p className="text-muted small mb-3">{cand.profile.headline}</p>
                  )}

                  {cand.profile?.skills?.length > 0 && (
                    <div className="d-flex flex-wrap gap-1 mb-3">
                      {cand.profile.skills.slice(0, 5).map((s, idx) => (
                        <span key={idx} className="skill-chip">
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                  <a
                    href={resolveAssetUrl(cand.resumeUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-soft-primary btn-sm d-flex align-items-center gap-1"
                  >
                    <FiDownload size={14} /> Resume
                  </a>
                  {cand.profile?.linkedinUrl && (
                    <a
                      href={cand.profile.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline-jobify btn-sm d-flex align-items-center gap-1"
                    >
                      LinkedIn <FiExternalLink size={13} />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RecruiterCandidatesPage;

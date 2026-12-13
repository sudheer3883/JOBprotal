import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import PortalAuthCard from '../components/PortalAuthCard';

const LoginPage = ({ defaultRole = 'student', initialMode = 'login' }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryRole = searchParams.get('role');
  const resolvedDefault = ['student', 'recruiter', 'admin'].includes(queryRole)
    ? queryRole
    : defaultRole;

  const [role, setRole] = useState(resolvedDefault);

  useEffect(() => {
    setRole(resolvedDefault);
  }, [resolvedDefault]);

  const handleRoleChange = (nextRole) => {
    setRole(nextRole);
    setSearchParams({ role: nextRole }, { replace: true });
  };

  return (
    <div className="auth-page-wrapper py-5 d-flex align-items-center">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-5 col-md-8">
            <PortalAuthCard
              role={role}
              onRoleChange={handleRoleChange}
              initialMode={initialMode}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;

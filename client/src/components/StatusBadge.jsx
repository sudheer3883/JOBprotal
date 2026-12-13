import { getStatusBadgeClass } from '../utils/formatters';

const StatusBadge = ({ status }) => {
  return (
    <span className={`badge rounded-pill px-3 py-2 ${getStatusBadgeClass(status)}`}>
      {status}
    </span>
  );
};

export default StatusBadge;

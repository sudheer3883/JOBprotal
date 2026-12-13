import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const Pagination = ({ page, totalPages, onPageChange }) => {
  if (!totalPages || totalPages <= 1) return null;

  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    pages.push(i);
  }

  return (
    <nav aria-label="Page navigation" className="mt-4 d-flex justify-content-center">
      <ul className="pagination gap-1 mb-0">
        <li className={`page-item ${page <= 1 ? 'disabled' : ''}`}>
          <button
            className="page-link rounded-3 border"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
          >
            <FiChevronLeft size={16} />
          </button>
        </li>
        {pages.map((p) => (
          <li key={p} className={`page-item ${p === page ? 'active' : ''}`}>
            <button
              className="page-link rounded-3 border"
              style={
                p === page
                  ? { backgroundColor: 'var(--primary)', borderColor: 'var(--primary)', color: '#fff' }
                  : {}
              }
              onClick={() => onPageChange(p)}
            >
              {p}
            </button>
          </li>
        ))}
        <li className={`page-item ${page >= totalPages ? 'disabled' : ''}`}>
          <button
            className="page-link rounded-3 border"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
          >
            <FiChevronRight size={16} />
          </button>
        </li>
      </ul>
    </nav>
  );
};

export default Pagination;

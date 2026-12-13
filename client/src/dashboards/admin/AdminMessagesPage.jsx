import { useState, useEffect } from 'react';
import { FiMail } from 'react-icons/fi';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';
import EmptyState from '../../components/EmptyState';

const AdminMessagesPage = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMessages = async () => {
      try {
        setLoading(true);
        const { data } = await api.get('/admin/contacts');
        setMessages(data.messages || []);
      } finally {
        setLoading(false);
      }
    };
    loadMessages();
  }, []);

  return (
    <div>
      <div className="mb-4">
        <h3 className="fw-bold mb-1">Contact Inquiries</h3>
        <p className="text-muted mb-0">Messages submitted through the public Contact Us page.</p>
      </div>

      {loading ? (
        <div className="jobify-card p-4">
          <div className="skeleton-box" style={{ height: 180 }} />
        </div>
      ) : messages.length === 0 ? (
        <EmptyState
          icon={FiMail}
          title="No contact inquiries yet"
          description="Messages sent via the Contact Us page will appear here."
        />
      ) : (
        <div className="d-flex flex-column gap-3">
          {messages.map((m) => (
            <div key={m._id} className="jobify-card p-4">
              <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                <div>
                  <h6 className="fw-bold mb-0">{m.subject}</h6>
                  <small className="text-muted">
                    From <strong>{m.name}</strong> ({m.email})
                  </small>
                </div>
                <span className="text-muted small">{formatDate(m.createdAt)}</span>
              </div>
              <p className="text-muted small mb-0">{m.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminMessagesPage;

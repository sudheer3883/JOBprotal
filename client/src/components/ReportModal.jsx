import { useState } from 'react';
import { FiFlag, FiX } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../services/api';

const ReportModal = ({ show, onClose, job }) => {
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!show || !job) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reason.trim()) {
      toast.error('Please describe why you are reporting this listing');
      return;
    }
    try {
      setSubmitting(true);
      await api.post(`/jobs/${job._id}/report`, { reason });
      toast.success('Listing reported. Thank you for keeping Jobify safe.');
      setReason('');
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to submit report');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15, 23, 42, 0.55)', zIndex: 1055 }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 rounded-4 shadow-lg">
          <div className="modal-header border-bottom px-4 py-3">
            <h5 className="modal-title fw-bold d-flex align-items-center gap-2 mb-0">
              <FiFlag className="text-danger" /> Report Job Listing
            </h5>
            <button type="button" className="btn btn-light rounded-circle p-2" onClick={onClose}>
              <FiX size={18} />
            </button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="modal-body p-4">
              <p className="text-muted small mb-3">
                Reporting <strong>{job.title}</strong> at <strong>{job.companyName}</strong>
              </p>
              <label className="form-label fw-semibold small">Reason for reporting</label>
              <textarea
                rows="4"
                className="form-control"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g., Misleading compensation, spam, scam, or inappropriate content..."
                required
              />
            </div>
            <div className="modal-footer border-top px-4 py-3">
              <button type="button" className="btn btn-outline-jobify" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-danger rounded-3 px-4" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Report'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ReportModal;

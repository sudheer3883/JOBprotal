import { useState } from 'react';
import { FiMail, FiMapPin, FiPhone, FiSend } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../services/api';

const ContactPage = () => {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const { data } = await api.post('/public/contact', form);
      toast.success(data.message);
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send message');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="py-5">
      <div className="container">
        <div className="text-center mb-5">
          <span className="hero-badge mb-2">Contact Support</span>
          <h2 className="fw-bold mb-2">Get in Touch With Jobify</h2>
          <p className="text-muted mx-auto" style={{ maxWidth: 540 }}>
            Have a question about hiring plans, campus partnerships, or your candidate account? Drop us a message.
          </p>
        </div>

        <div className="row g-4">
          <div className="col-lg-4">
            <div className="jobify-card p-4 h-100 d-flex flex-column gap-4">
              <div className="d-flex align-items-start gap-3">
                <div className="p-3 rounded-3" style={{ backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }}>
                  <FiMail size={20} />
                </div>
                <div>
                  <h6 className="fw-bold mb-1">Email Us</h6>
                  <p className="text-muted small mb-0">support@jobify-portal.com</p>
                </div>
              </div>
              <div className="d-flex align-items-start gap-3">
                <div className="p-3 rounded-3" style={{ backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }}>
                  <FiPhone size={20} />
                </div>
                <div>
                  <h6 className="fw-bold mb-1">Call Us</h6>
                  <p className="text-muted small mb-0">+1 (415) 890-4210 (Mon–Fri, 9am–6pm)</p>
                </div>
              </div>
              <div className="d-flex align-items-start gap-3">
                <div className="p-3 rounded-3" style={{ backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }}>
                  <FiMapPin size={20} />
                </div>
                <div>
                  <h6 className="fw-bold mb-1">Headquarters</h6>
                  <p className="text-muted small mb-0">548 Market Street, San Francisco, CA 94104</p>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-8">
            <div className="jobify-card p-4 p-md-5">
              <form onSubmit={handleSubmit}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Full Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Email Address *</label>
                    <input
                      type="email"
                      className="form-control"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-semibold small">Subject *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-semibold small">Message *</label>
                    <textarea
                      rows="5"
                      className="form-control"
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary-jobify px-4 py-2 mt-4" disabled={submitting}>
                  <FiSend className="me-2" />
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;

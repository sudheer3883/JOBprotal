import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FiSave } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../../services/api';
import { JOB_CATEGORIES, EXPERIENCE_LEVELS, WORK_MODES, EMPLOYMENT_TYPES } from '../../utils/formatters';

const RecruiterPostJobPage = () => {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    title: '',
    companyName: '',
    description: '',
    responsibilities: '',
    jobType: 'Job',
    employmentType: 'Full-time',
    workMode: 'Hybrid',
    category: 'Software Engineering',
    location: '',
    salaryMin: '',
    salaryMax: '',
    salaryCurrency: 'USD',
    salaryPeriod: 'year',
    duration: '',
    requiredSkills: '',
    experienceLevel: 'Fresher / Entry',
    education: "Bachelor's Degree or Equivalent",
    applicationDeadline: '',
    openings: 1,
  });

  useEffect(() => {
    const loadInitial = async () => {
      try {
        if (isEditing) {
          const { data } = await api.get(`/jobs/${id}`);
          const j = data.job;
          setForm({
            title: j.title || '',
            companyName: j.companyName || '',
            description: j.description || '',
            responsibilities: (j.responsibilities || []).join('\n'),
            jobType: j.jobType || 'Job',
            employmentType: j.employmentType || 'Full-time',
            workMode: j.workMode || 'Hybrid',
            category: j.category || 'Software Engineering',
            location: j.location || '',
            salaryMin: j.salaryMin || '',
            salaryMax: j.salaryMax || '',
            salaryCurrency: j.salaryCurrency || 'USD',
            salaryPeriod: j.salaryPeriod || 'year',
            duration: j.duration || '',
            requiredSkills: (j.requiredSkills || []).join(', '),
            experienceLevel: j.experienceLevel || 'Fresher / Entry',
            education: j.education || '',
            applicationDeadline: j.applicationDeadline
              ? new Date(j.applicationDeadline).toISOString().split('T')[0]
              : '',
            openings: j.openings || 1,
          });
        } else {
          const { data } = await api.get('/recruiters/profile');
          if (data.company?.name) {
            setForm((prev) => ({
              ...prev,
              companyName: data.company.name,
              location: data.company.location || '',
            }));
          }
        }
      } catch {
        toast.error('Failed to load job form data');
      } finally {
        setLoading(false);
      }
    };
    loadInitial();
  }, [id, isEditing]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const payload = {
        ...form,
        salaryMin: Number(form.salaryMin) || 0,
        salaryMax: Number(form.salaryMax) || 0,
        openings: Number(form.openings) || 1,
      };

      if (isEditing) {
        await api.put(`/jobs/${id}`, payload);
        toast.success('Job listing updated successfully!');
      } else {
        await api.post('/jobs', payload);
        toast.success(`${form.jobType} published successfully!`);
      }
      navigate('/recruiter/manage-jobs');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save listing');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="jobify-card p-5">
        <div className="skeleton-box" style={{ height: 320 }} />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4">
        <h3 className="fw-bold mb-1">{isEditing ? 'Edit Job Posting' : 'Post a New Job or Internship'}</h3>
        <p className="text-muted mb-0">
          Provide clear role expectations, compensation, and skills to attract qualified candidates.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="jobify-card p-4 p-md-5">
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label fw-semibold small">Job / Internship Title *</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Full Stack MERN Developer"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>
          <div className="col-md-6">
            <label className="form-label fw-semibold small">Company Name *</label>
            <input
              type="text"
              className="form-control"
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              required
            />
          </div>

          <div className="col-md-4">
            <label className="form-label fw-semibold small">Posting Type *</label>
            <select
              className="form-select"
              value={form.jobType}
              onChange={(e) =>
                setForm({
                  ...form,
                  jobType: e.target.value,
                  employmentType: e.target.value === 'Internship' ? 'Internship' : 'Full-time',
                  salaryPeriod: e.target.value === 'Internship' ? 'month' : 'year',
                })
              }
            >
              <option value="Job">Job</option>
              <option value="Internship">Internship</option>
            </select>
          </div>

          <div className="col-md-4">
            <label className="form-label fw-semibold small">Employment Type *</label>
            <select
              className="form-select"
              value={form.employmentType}
              onChange={(e) => setForm({ ...form, employmentType: e.target.value })}
            >
              {EMPLOYMENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-4">
            <label className="form-label fw-semibold small">Work Mode *</label>
            <select
              className="form-select"
              value={form.workMode}
              onChange={(e) => setForm({ ...form, workMode: e.target.value })}
            >
              {WORK_MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-6">
            <label className="form-label fw-semibold small">Category *</label>
            <select
              className="form-select"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {JOB_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-6">
            <label className="form-label fw-semibold small">Location *</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. San Francisco, CA or Remote"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              required
            />
          </div>

          <div className="col-md-3">
            <label className="form-label fw-semibold small">Min Salary / Stipend</label>
            <input
              type="number"
              className="form-control"
              placeholder="e.g. 80000"
              value={form.salaryMin}
              onChange={(e) => setForm({ ...form, salaryMin: e.target.value })}
            />
          </div>
          <div className="col-md-3">
            <label className="form-label fw-semibold small">Max Salary / Stipend</label>
            <input
              type="number"
              className="form-control"
              placeholder="e.g. 120000"
              value={form.salaryMax}
              onChange={(e) => setForm({ ...form, salaryMax: e.target.value })}
            />
          </div>
          <div className="col-md-3">
            <label className="form-label fw-semibold small">Currency</label>
            <select
              className="form-select"
              value={form.salaryCurrency}
              onChange={(e) => setForm({ ...form, salaryCurrency: e.target.value })}
            >
              <option value="USD">USD ($)</option>
              <option value="INR">INR (₹)</option>
              <option value="EUR">EUR (€)</option>
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label fw-semibold small">Pay Period</label>
            <select
              className="form-select"
              value={form.salaryPeriod}
              onChange={(e) => setForm({ ...form, salaryPeriod: e.target.value })}
            >
              <option value="year">Per Year</option>
              <option value="month">Per Month</option>
              <option value="hour">Per Hour</option>
            </select>
          </div>

          <div className="col-md-4">
            <label className="form-label fw-semibold small">Experience Level</label>
            <select
              className="form-select"
              value={form.experienceLevel}
              onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}
            >
              {EXPERIENCE_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-4">
            <label className="form-label fw-semibold small">Education Requirement</label>
            <input
              type="text"
              className="form-control"
              value={form.education}
              onChange={(e) => setForm({ ...form, education: e.target.value })}
            />
          </div>

          <div className="col-md-2">
            <label className="form-label fw-semibold small">Openings</label>
            <input
              type="number"
              min="1"
              className="form-control"
              value={form.openings}
              onChange={(e) => setForm({ ...form, openings: e.target.value })}
            />
          </div>

          <div className="col-md-2">
            <label className="form-label fw-semibold small">Deadline *</label>
            <input
              type="date"
              className="form-control"
              value={form.applicationDeadline}
              onChange={(e) => setForm({ ...form, applicationDeadline: e.target.value })}
              required
            />
          </div>

          {form.jobType === 'Internship' && (
            <div className="col-md-4">
              <label className="form-label fw-semibold small">Internship Duration</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. 3 Months"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
              />
            </div>
          )}

          <div className={form.jobType === 'Internship' ? 'col-md-8' : 'col-12'}>
            <label className="form-label fw-semibold small">Required Skills (comma-separated)</label>
            <input
              type="text"
              className="form-control"
              placeholder="React, Node.js, MongoDB, Express, TypeScript"
              value={form.requiredSkills}
              onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })}
            />
          </div>

          <div className="col-12">
            <label className="form-label fw-semibold small">Job Description *</label>
            <textarea
              rows="5"
              className="form-control"
              placeholder="Describe the team, role impact, and ideal candidate..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />
          </div>

          <div className="col-12">
            <label className="form-label fw-semibold small">
              Key Responsibilities (one per line)
            </label>
            <textarea
              rows="4"
              className="form-control"
              placeholder="Design scalable APIs&#10;Collaborate with product designers"
              value={form.responsibilities}
              onChange={(e) => setForm({ ...form, responsibilities: e.target.value })}
            />
          </div>
        </div>

        <div className="d-flex justify-content-end gap-2 mt-4">
          <button
            type="button"
            className="btn btn-outline-jobify"
            onClick={() => navigate('/recruiter/manage-jobs')}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary-jobify px-4" disabled={submitting}>
            <FiSave className="me-2" />
            {submitting ? 'Saving...' : isEditing ? 'Update Listing' : 'Publish Listing'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default RecruiterPostJobPage;

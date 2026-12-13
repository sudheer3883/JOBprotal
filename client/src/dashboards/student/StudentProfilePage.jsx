import { useState, useEffect } from 'react';
import { FiCamera, FiPlus, FiTrash2, FiSave } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api, { resolveAssetUrl } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { getInitials } from '../../utils/formatters';

const StudentProfilePage = () => {
  const { refreshUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    location: '',
    headline: '',
    portfolioUrl: '',
    linkedinUrl: '',
    githubUrl: '',
    aboutMe: '',
    skills: [],
    education: [],
    experience: [],
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        const { data } = await api.get('/students/profile');
        const p = data.profile;
        setForm({
          fullName: p.fullName || '',
          email: p.email || '',
          phone: p.phone || '',
          location: p.location || '',
          headline: p.headline || '',
          portfolioUrl: p.portfolioUrl || '',
          linkedinUrl: p.linkedinUrl || '',
          githubUrl: p.githubUrl || '',
          aboutMe: p.aboutMe || '',
          skills: p.skills || [],
          education: p.education || [],
          experience: p.experience || [],
        });
        setAvatarPreview(p.profilePicture ? resolveAssetUrl(p.profilePicture) : '');
      } catch {
        toast.error('Failed to load student profile');
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const addSkill = () => {
    const s = skillInput.trim();
    if (!s) return;
    if (!form.skills.includes(s)) {
      setForm({ ...form, skills: [...form.skills, s] });
    }
    setSkillInput('');
  };

  const removeSkill = (skill) => {
    setForm({ ...form, skills: form.skills.filter((s) => s !== skill) });
  };

  const addEducation = () => {
    setForm({
      ...form,
      education: [
        ...form.education,
        { institution: '', degree: '', fieldOfStudy: '', startYear: '', endYear: '', grade: '' },
      ],
    });
  };

  const updateEducation = (idx, key, val) => {
    const copy = [...form.education];
    copy[idx] = { ...copy[idx], [key]: val };
    setForm({ ...form, education: copy });
  };

  const removeEducation = (idx) => {
    setForm({ ...form, education: form.education.filter((_, i) => i !== idx) });
  };

  const addExperience = () => {
    setForm({
      ...form,
      experience: [...form.experience, { title: '', company: '', duration: '', description: '' }],
    });
  };

  const updateExperience = (idx, key, val) => {
    const copy = [...form.experience];
    copy[idx] = { ...copy[idx], [key]: val };
    setForm({ ...form, experience: copy });
  };

  const removeExperience = (idx) => {
    setForm({ ...form, experience: form.experience.filter((_, i) => i !== idx) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const fd = new FormData();
      fd.append('fullName', form.fullName);
      fd.append('phone', form.phone);
      fd.append('location', form.location);
      fd.append('headline', form.headline);
      fd.append('portfolioUrl', form.portfolioUrl);
      fd.append('linkedinUrl', form.linkedinUrl);
      fd.append('githubUrl', form.githubUrl);
      fd.append('aboutMe', form.aboutMe);
      fd.append('skills', JSON.stringify(form.skills));
      fd.append('education', JSON.stringify(form.education));
      fd.append('experience', JSON.stringify(form.experience));
      if (avatarFile) fd.append('profilePicture', avatarFile);

      await api.put('/students/profile', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      await refreshUser();
      toast.success('Profile saved successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save profile');
    } finally {
      setSaving(false);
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
        <h3 className="fw-bold mb-1">My Candidate Profile</h3>
        <p className="text-muted mb-0">
          Keep your profile updated so recruiters can evaluate your skills, education, and portfolio.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="d-flex flex-column gap-4">
        {/* Basic Info + Avatar */}
        <div className="jobify-card p-4">
          <div className="d-flex flex-wrap align-items-center gap-4 pb-4 border-bottom mb-4">
            <div className="position-relative">
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt={form.fullName}
                  className="rounded-circle object-fit-cover border"
                  style={{ width: 88, height: 88 }}
                />
              ) : (
                <div
                  className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold fs-3"
                  style={{ width: 88, height: 88, backgroundColor: 'var(--primary)' }}
                >
                  {getInitials(form.fullName)}
                </div>
              )}
              <label
                htmlFor="avatarUpload"
                className="btn btn-primary-jobify btn-sm rounded-circle p-2 position-absolute bottom-0 end-0"
                style={{ cursor: 'pointer' }}
                title="Change profile photo"
              >
                <FiCamera size={14} />
              </label>
              <input
                type="file"
                id="avatarUpload"
                accept="image/*"
                className="d-none"
                onChange={handleAvatarChange}
              />
            </div>
            <div>
              <h5 className="fw-bold mb-1">{form.fullName}</h5>
              <p className="text-muted small mb-1">{form.email}</p>
              <span className="badge rounded-pill badge-soft-primary">Student Profile</span>
            </div>
          </div>

          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label fw-semibold small">Full Name *</label>
              <input
                type="text"
                className="form-control"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-semibold small">Email</label>
              <input type="email" className="form-control bg-light" value={form.email} disabled />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-semibold small">Phone</label>
              <input
                type="text"
                className="form-control"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-semibold small">Location</label>
              <input
                type="text"
                className="form-control"
                placeholder="City, State / Country"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>
            <div className="col-12">
              <label className="form-label fw-semibold small">Professional Headline</label>
              <input
                type="text"
                className="form-control"
                value={form.headline}
                onChange={(e) => setForm({ ...form, headline: e.target.value })}
              />
            </div>
            <div className="col-12">
              <label className="form-label fw-semibold small">About Me</label>
              <textarea
                rows="3"
                className="form-control"
                value={form.aboutMe}
                onChange={(e) => setForm({ ...form, aboutMe: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* Social & Portfolio Links */}
        <div className="jobify-card p-4">
          <h5 className="fw-bold mb-3">Links &amp; Portfolio</h5>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label fw-semibold small">Portfolio URL</label>
              <input
                type="url"
                className="form-control"
                placeholder="https://yoursite.dev"
                value={form.portfolioUrl}
                onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label fw-semibold small">LinkedIn URL</label>
              <input
                type="url"
                className="form-control"
                placeholder="https://linkedin.com/in/..."
                value={form.linkedinUrl}
                onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label fw-semibold small">GitHub URL</label>
              <input
                type="url"
                className="form-control"
                placeholder="https://github.com/..."
                value={form.githubUrl}
                onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* Skills */}
        <div className="jobify-card p-4">
          <h5 className="fw-bold mb-3">Skills</h5>
          <div className="d-flex gap-2 mb-3">
            <input
              type="text"
              className="form-control"
              placeholder="Add a skill (e.g., React, Python, SQL)"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addSkill();
                }
              }}
            />
            <button type="button" className="btn btn-soft-primary px-4" onClick={addSkill}>
              Add
            </button>
          </div>
          <div className="d-flex flex-wrap gap-2">
            {form.skills.map((skill) => (
              <span key={skill} className="skill-chip px-3 py-2 d-inline-flex align-items-center gap-2">
                {skill}
                <button
                  type="button"
                  className="btn-close"
                  style={{ fontSize: '0.6rem' }}
                  onClick={() => removeSkill(skill)}
                />
              </span>
            ))}
          </div>
        </div>

        {/* Education */}
        <div className="jobify-card p-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold mb-0">Education</h5>
            <button type="button" className="btn btn-soft-primary btn-sm" onClick={addEducation}>
              <FiPlus className="me-1" /> Add Education
            </button>
          </div>
          {form.education.map((edu, idx) => (
            <div key={idx} className="border rounded-3 p-3 mb-3 bg-light">
              <div className="row g-2">
                <div className="col-md-6">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="University / Institution"
                    value={edu.institution}
                    onChange={(e) => updateEducation(idx, 'institution', e.target.value)}
                  />
                </div>
                <div className="col-md-6">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Degree (e.g. B.Tech CS)"
                    value={edu.degree}
                    onChange={(e) => updateEducation(idx, 'degree', e.target.value)}
                  />
                </div>
                <div className="col-md-4">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Start Year"
                    value={edu.startYear}
                    onChange={(e) => updateEducation(idx, 'startYear', e.target.value)}
                  />
                </div>
                <div className="col-md-4">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="End Year"
                    value={edu.endYear}
                    onChange={(e) => updateEducation(idx, 'endYear', e.target.value)}
                  />
                </div>
                <div className="col-md-3">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="GPA / %"
                    value={edu.grade}
                    onChange={(e) => updateEducation(idx, 'grade', e.target.value)}
                  />
                </div>
                <div className="col-md-1 d-grid">
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => removeEducation(idx)}
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Experience */}
        <div className="jobify-card p-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold mb-0">Experience</h5>
            <button type="button" className="btn btn-soft-primary btn-sm" onClick={addExperience}>
              <FiPlus className="me-1" /> Add Experience
            </button>
          </div>
          {form.experience.map((exp, idx) => (
            <div key={idx} className="border rounded-3 p-3 mb-3 bg-light">
              <div className="row g-2">
                <div className="col-md-4">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Role Title"
                    value={exp.title}
                    onChange={(e) => updateExperience(idx, 'title', e.target.value)}
                  />
                </div>
                <div className="col-md-4">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Company"
                    value={exp.company}
                    onChange={(e) => updateExperience(idx, 'company', e.target.value)}
                  />
                </div>
                <div className="col-md-3">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Duration (e.g. May-Aug 2025)"
                    value={exp.duration}
                    onChange={(e) => updateExperience(idx, 'duration', e.target.value)}
                  />
                </div>
                <div className="col-md-1 d-grid">
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => removeExperience(idx)}
                  >
                    <FiTrash2 />
                  </button>
                </div>
                <div className="col-12">
                  <textarea
                    rows="2"
                    className="form-control form-control-sm"
                    placeholder="Key achievements & responsibilities"
                    value={exp.description}
                    onChange={(e) => updateExperience(idx, 'description', e.target.value)}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="d-flex justify-content-end">
          <button type="submit" className="btn btn-primary-jobify px-5 py-2" disabled={saving}>
            <FiSave className="me-2" />
            {saving ? 'Saving Changes...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default StudentProfilePage;

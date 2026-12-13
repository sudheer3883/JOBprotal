const RecruiterProfile = require('../models/RecruiterProfile');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { uploadBuffer, deleteUploadedFile } = require('../services/fileService');

/**
 * Ensure recruiter profile and linked company exist for the authenticated recruiter.
 */
const ensureRecruiterAndCompany = async (user) => {
  let company = await Company.findOne({ owner: user._id });
  if (!company) {
    company = await Company.create({
      owner: user._id,
      name: `${user.name}'s Company`,
      location: 'Remote',
    });
  }

  let profile = await RecruiterProfile.findOne({ user: user._id }).populate('company');
  if (!profile) {
    profile = await RecruiterProfile.create({
      user: user._id,
      company: company._id,
      fullName: user.name,
      email: user.email,
      profilePicture: user.avatar || '',
    });
    profile = await RecruiterProfile.findById(profile._id).populate('company');
  } else if (!profile.company) {
    profile.company = company._id;
    await profile.save();
    profile = await RecruiterProfile.findById(profile._id).populate('company');
  }

  return { profile, company };
};

/**
 * @desc    Get recruiter profile and company profile
 * @route   GET /api/recruiters/profile
 * @access  Private (Recruiter)
 */
const getProfile = asyncHandler(async (req, res) => {
  const { profile, company } = await ensureRecruiterAndCompany(req.user);
  res.json({
    success: true,
    profile,
    company,
  });
});

/**
 * @desc    Update recruiter profile & company profile (supports company logo upload)
 * @route   PUT /api/recruiters/profile
 * @access  Private (Recruiter)
 */
const updateProfile = asyncHandler(async (req, res) => {
  const { profile, company } = await ensureRecruiterAndCompany(req.user);

  const recruiterFields = ['fullName', 'phone', 'designation', 'linkedinUrl', 'emailNotifications'];
  recruiterFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      profile[field] = req.body[field];
    }
  });

  const companyFields = [
    { bodyKey: 'companyName', modelKey: 'name' },
    { bodyKey: 'industry', modelKey: 'industry' },
    { bodyKey: 'size', modelKey: 'size' },
    { bodyKey: 'website', modelKey: 'website' },
    { bodyKey: 'companyLocation', modelKey: 'location' },
    { bodyKey: 'location', modelKey: 'location' },
    { bodyKey: 'foundedYear', modelKey: 'foundedYear' },
    { bodyKey: 'description', modelKey: 'description' },
  ];

  companyFields.forEach(({ bodyKey, modelKey }) => {
    if (req.body[bodyKey] !== undefined && req.body[bodyKey] !== '') {
      company[modelKey] = req.body[bodyKey];
    }
  });

  if (req.file) {
    if (company.logoPublicId) {
      await deleteUploadedFile(company.logoPublicId, 'image');
    }
    const uploaded = await uploadBuffer(req.file, 'jobify/company-logos', 'image');
    company.logo = uploaded.url;
    company.logoPublicId = uploaded.publicId;
  }

  await Promise.all([profile.save(), company.save()]);

  await User.findByIdAndUpdate(req.user._id, {
    name: profile.fullName,
  });

  // Sync updated companyName onto active jobs if changed
  if (req.body.companyName) {
    await Job.updateMany({ company: company._id }, { companyName: company.name });
  }

  const updatedProfile = await RecruiterProfile.findById(profile._id).populate('company');

  res.json({
    success: true,
    message: 'Company and recruiter profile updated successfully',
    profile: updatedProfile,
    company,
  });
});

/**
 * @desc    Get recruiter dashboard stats and analytics
 * @route   GET /api/recruiters/dashboard
 * @access  Private (Recruiter)
 */
const getDashboard = asyncHandler(async (req, res) => {
  await ensureRecruiterAndCompany(req.user);

  const [jobs, applications] = await Promise.all([
    Job.find({ recruiter: req.user._id }).sort({ createdAt: -1 }).lean(),
    Application.find({ recruiter: req.user._id })
      .populate('job', 'title jobType')
      .populate('studentProfile', 'profilePicture headline skills location')
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  const totalJobs = jobs.length;
  const activeJobs = jobs.filter((j) => j.isActive && j.status === 'approved').length;
  const totalApplications = applications.length;
  const shortlistedCount = applications.filter((a) =>
    ['Shortlisted', 'Selected'].includes(a.status)
  ).length;
  const interviewsScheduled = applications.filter((a) => a.status === 'Interview Scheduled').length;

  // Status breakdown chart
  const statusCounts = ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'].map(
    (status) => ({
      name: status,
      count: applications.filter((a) => a.status === status).length,
    })
  );

  // Applications per job (top 6 jobs)
  const appsPerJob = jobs.slice(0, 6).map((job) => ({
    name: job.title.length > 20 ? `${job.title.slice(0, 18)}...` : job.title,
    applicants: job.applicantsCount || 0,
    views: job.viewsCount || 0,
  }));

  // Monthly application trend (6 months)
  const now = new Date();
  const monthlyTrend = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    monthlyTrend.push({
      key: `${d.getFullYear()}-${d.getMonth()}`,
      month: d.toLocaleString('en-US', { month: 'short' }),
      applications: 0,
    });
  }

  applications.forEach((app) => {
    const dt = new Date(app.createdAt);
    const key = `${dt.getFullYear()}-${dt.getMonth()}`;
    const bucket = monthlyTrend.find((m) => m.key === key);
    if (bucket) bucket.applications += 1;
  });

  res.json({
    success: true,
    stats: {
      totalJobs,
      activeJobs,
      totalApplications,
      shortlistedCount,
      interviewsScheduled,
      totalViews: jobs.reduce((sum, j) => sum + (j.viewsCount || 0), 0),
    },
    statusChart: statusCounts,
    appsPerJobChart: appsPerJob,
    monthlyTrend: monthlyTrend.map(({ month, applications: count }) => ({ month, applications: count })),
    recentApplications: applications.slice(0, 6),
    recentJobs: jobs.slice(0, 5),
  });
});

/**
 * @desc    Get unique candidates who applied to this recruiter's jobs
 * @route   GET /api/recruiters/candidates
 * @access  Private (Recruiter)
 */
const getCandidates = asyncHandler(async (req, res) => {
  const { search, skill, status } = req.query;

  const query = { recruiter: req.user._id };
  if (status && status !== 'All') query.status = status;

  const applications = await Application.find(query)
    .populate('job', 'title jobType')
    .populate('studentProfile')
    .sort({ createdAt: -1 })
    .lean();

  let candidates = applications.map((app) => ({
    applicationId: app._id,
    status: app.status,
    appliedAt: app.createdAt,
    jobTitle: app.job?.title || 'Job Listing',
    jobType: app.job?.jobType || 'Job',
    resumeUrl: app.resumeUrl,
    resumeOriginalName: app.resumeOriginalName,
    studentName: app.studentName,
    studentEmail: app.studentEmail,
    studentPhone: app.studentPhone,
    profile: app.studentProfile || {},
  }));

  if (search) {
    const q = search.toLowerCase();
    candidates = candidates.filter(
      (c) =>
        c.studentName?.toLowerCase().includes(q) ||
        c.studentEmail?.toLowerCase().includes(q) ||
        c.jobTitle?.toLowerCase().includes(q) ||
        c.profile?.headline?.toLowerCase().includes(q)
    );
  }

  if (skill) {
    const sk = skill.toLowerCase();
    candidates = candidates.filter((c) =>
      (c.profile?.skills || []).some((item) => item.toLowerCase().includes(sk))
    );
  }

  res.json({
    success: true,
    candidates,
  });
});

module.exports = {
  getProfile,
  updateProfile,
  getDashboard,
  getCandidates,
};

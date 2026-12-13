const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const RecruiterProfile = require('../models/RecruiterProfile');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');
const SavedJob = require('../models/SavedJob');
const Notification = require('../models/Notification');
const ContactMessage = require('../models/ContactMessage');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { createNotification, notifyMatchingStudentsForJob } = require('../services/notificationService');

/**
 * @desc    Admin dashboard analytics & platform overview
 * @route   GET /api/admin/dashboard
 * @access  Private (Admin)
 */
const getDashboard = asyncHandler(async (req, res) => {
  const [
    totalStudents,
    totalRecruiters,
    totalCompanies,
    totalJobs,
    pendingJobs,
    approvedJobs,
    reportedJobs,
    totalApplications,
    unreadContacts,
    jobsByCategory,
    recentUsers,
    recentJobs,
    applications,
  ] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'recruiter' }),
    Company.countDocuments(),
    Job.countDocuments(),
    Job.countDocuments({ status: 'pending' }),
    Job.countDocuments({ status: 'approved', isActive: true }),
    Job.countDocuments({ 'reports.0': { $exists: true } }),
    Application.countDocuments(),
    ContactMessage.countDocuments({ status: 'new' }),
    Job.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 },
    ]),
    User.find().select('-password').sort({ createdAt: -1 }).limit(5).lean(),
    Job.find().populate('company', 'name logo').sort({ createdAt: -1 }).limit(5).lean(),
    Application.find().select('createdAt status').lean(),
  ]);

  // 6-month platform activity chart
  const now = new Date();
  const monthlyData = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    monthlyData.push({
      key: `${d.getFullYear()}-${d.getMonth()}`,
      month: d.toLocaleString('en-US', { month: 'short' }),
      applications: 0,
    });
  }
  applications.forEach((a) => {
    const dt = new Date(a.createdAt);
    const bucket = monthlyData.find((m) => m.key === `${dt.getFullYear()}-${dt.getMonth()}`);
    if (bucket) bucket.applications += 1;
  });

  res.json({
    success: true,
    stats: {
      totalStudents,
      totalRecruiters,
      totalCompanies,
      totalJobs,
      pendingJobs,
      approvedJobs,
      reportedJobs,
      totalApplications,
      unreadContacts,
    },
    categoryChart: jobsByCategory.map((c) => ({ category: c._id || 'Other', count: c.count })),
    monthlyChart: monthlyData.map(({ month, applications: count }) => ({ month, applications: count })),
    recentUsers,
    recentJobs,
  });
});

/**
 * @desc    Get all users with optional role and search filters
 * @route   GET /api/admin/users
 * @access  Private (Admin)
 */
const getUsers = asyncHandler(async (req, res) => {
  const { role, search, page = 1, limit = 20 } = req.query;
  const query = {};

  if (role && role !== 'all') query.role = role;
  if (search) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [{ name: regex }, { email: regex }];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

  const [users, total] = await Promise.all([
    User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    User.countDocuments(query),
  ]);

  res.json({
    success: true,
    users,
    pagination: {
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  });
});

/**
 * @desc    Activate or deactivate a user account
 * @route   PATCH /api/admin/users/:id/status
 * @access  Private (Admin)
 */
const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  if (String(user._id) === String(req.user._id)) {
    throw new ApiError(400, 'You cannot deactivate your own admin account');
  }

  user.isActive = !user.isActive;
  await user.save();

  res.json({
    success: true,
    message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
    user,
  });
});

/**
 * @desc    Delete a user and associated data
 * @route   DELETE /api/admin/users/:id
 * @access  Private (Admin)
 */
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  if (String(user._id) === String(req.user._id)) {
    throw new ApiError(400, 'You cannot delete your own admin account');
  }

  if (user.role === 'student') {
    await Promise.all([
      StudentProfile.deleteOne({ user: user._id }),
      Application.deleteMany({ student: user._id }),
      SavedJob.deleteMany({ user: user._id }),
    ]);
  } else if (user.role === 'recruiter') {
    const recruiterJobs = await Job.find({ recruiter: user._id }).select('_id');
    const jobIds = recruiterJobs.map((j) => j._id);
    await Promise.all([
      RecruiterProfile.deleteOne({ user: user._id }),
      Company.deleteMany({ owner: user._id }),
      Application.deleteMany({ job: { $in: jobIds } }),
      SavedJob.deleteMany({ job: { $in: jobIds } }),
      Job.deleteMany({ recruiter: user._id }),
    ]);
  }

  await Notification.deleteMany({ recipient: user._id });
  await User.deleteOne({ _id: user._id });

  res.json({
    success: true,
    message: 'User and related records deleted successfully',
  });
});

/**
 * @desc    Get all companies for admin management
 * @route   GET /api/admin/companies
 * @access  Private (Admin)
 */
const getCompanies = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const query = {};
  if (search) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [{ name: regex }, { industry: regex }, { location: regex }];
  }

  const companies = await Company.find(query)
    .populate('owner', 'name email isActive')
    .sort({ createdAt: -1 })
    .lean();

  const jobCounts = await Job.aggregate([
    { $group: { _id: '$company', totalJobs: { $sum: 1 } } },
  ]);
  const countMap = new Map(jobCounts.map((c) => [String(c._id), c.totalJobs]));

  const enriched = companies.map((c) => ({
    ...c,
    totalJobs: countMap.get(String(c._id)) || 0,
  }));

  res.json({
    success: true,
    companies: enriched,
  });
});

/**
 * @desc    Verify or unverify a company
 * @route   PATCH /api/admin/companies/:id/verify
 * @access  Private (Admin)
 */
const toggleCompanyVerify = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) {
    throw new ApiError(404, 'Company not found');
  }

  company.verified = !company.verified;
  await company.save();

  res.json({
    success: true,
    message: `Company ${company.verified ? 'verified' : 'unverified'} successfully`,
    company,
  });
});

/**
 * @desc    Get all jobs for admin moderation (including pending & reported)
 * @route   GET /api/admin/jobs
 * @access  Private (Admin)
 */
const getJobs = asyncHandler(async (req, res) => {
  const { status, reportedOnly, search } = req.query;
  const query = {};

  if (status && status !== 'all') query.status = status;
  if (reportedOnly === 'true') query['reports.0'] = { $exists: true };
  if (search) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [{ title: regex }, { companyName: regex }, { location: regex }];
  }

  const jobs = await Job.find(query)
    .populate('company', 'name logo')
    .populate('recruiter', 'name email')
    .populate('reports.user', 'name email')
    .sort({ createdAt: -1 })
    .lean();

  res.json({
    success: true,
    jobs,
  });
});

/**
 * @desc    Approve or reject a job listing
 * @route   PATCH /api/admin/jobs/:id/status
 * @access  Private (Admin)
 */
const updateJobStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['pending', 'approved', 'rejected'].includes(status)) {
    throw new ApiError(400, 'Invalid moderation status');
  }

  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new ApiError(404, 'Job not found');
  }

  job.status = status;
  if (status === 'rejected') {
    job.isActive = false;
  }
  await job.save();

  await createNotification({
    recipient: job.recruiter,
    sender: req.user._id,
    type: 'job_moderation',
    title: `Job Listing ${status.charAt(0).toUpperCase() + status.slice(1)}`,
    message: `Your job posting "${job.title}" has been ${status} by an administrator.`,
    link: '/recruiter/manage-jobs',
    relatedJob: job._id,
  });

  if (status === 'approved') {
    notifyMatchingStudentsForJob(job, job.recruiter);
  }

  res.json({
    success: true,
    message: `Job status updated to ${status}`,
    job,
  });
});

/**
 * @desc    Dismiss reports on a job listing
 * @route   PATCH /api/admin/jobs/:id/dismiss-reports
 * @access  Private (Admin)
 */
const dismissJobReports = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new ApiError(404, 'Job not found');
  }

  job.reports = [];
  await job.save();

  res.json({
    success: true,
    message: 'Reports dismissed',
    job,
  });
});

/**
 * @desc    Delete any inappropriate job listing
 * @route   DELETE /api/admin/jobs/:id
 * @access  Private (Admin)
 */
const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new ApiError(404, 'Job not found');
  }

  await Promise.all([
    Application.deleteMany({ job: job._id }),
    SavedJob.deleteMany({ job: job._id }),
    Job.deleteOne({ _id: job._id }),
  ]);

  res.json({
    success: true,
    message: 'Job listing deleted permanently',
  });
});

/**
 * @desc    Get contact inquiries for admin review
 * @route   GET /api/admin/contacts
 * @access  Private (Admin)
 */
const getContactMessages = asyncHandler(async (req, res) => {
  const messages = await ContactMessage.find().sort({ createdAt: -1 }).lean();
  res.json({ success: true, messages });
});

module.exports = {
  getDashboard,
  getUsers,
  toggleUserStatus,
  deleteUser,
  getCompanies,
  toggleCompanyVerify,
  getJobs,
  updateJobStatus,
  dismissJobReports,
  deleteJob,
  getContactMessages,
};

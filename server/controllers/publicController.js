const Company = require('../models/Company');
const Job = require('../models/Job');
const User = require('../models/User');
const ContactMessage = require('../models/ContactMessage');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * @desc    Get public companies directory with open position counts
 * @route   GET /api/public/companies
 * @access  Public
 */
const getCompanies = asyncHandler(async (req, res) => {
  const { search, industry } = req.query;
  const query = {};

  if (search) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [{ name: regex }, { industry: regex }, { location: regex }];
  }
  if (industry && industry !== 'All') {
    query.industry = new RegExp(industry.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  }

  const companies = await Company.find(query).sort({ verified: -1, createdAt: -1 }).lean();

  const openJobsAgg = await Job.aggregate([
    { $match: { status: 'approved', isActive: true } },
    { $group: { _id: '$company', openPositions: { $sum: 1 } } },
  ]);
  const openMap = new Map(openJobsAgg.map((item) => [String(item._id), item.openPositions]));

  const enriched = companies.map((company) => ({
    ...company,
    openPositions: openMap.get(String(company._id)) || 0,
  }));

  res.json({
    success: true,
    companies: enriched,
  });
});

/**
 * @desc    Get single company details and its open jobs
 * @route   GET /api/public/companies/:id
 * @access  Public
 */
const getCompanyById = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id).lean();
  if (!company) {
    throw new ApiError(404, 'Company not found');
  }

  const jobs = await Job.find({
    company: company._id,
    status: 'approved',
    isActive: true,
  })
    .sort({ createdAt: -1 })
    .lean();

  res.json({
    success: true,
    company,
    jobs,
  });
});

/**
 * @desc    Get live platform stats and category counts for Home page
 * @route   GET /api/public/stats
 * @access  Public
 */
const getPlatformStats = asyncHandler(async (req, res) => {
  const [totalJobs, totalInternships, totalCompanies, totalCandidates, categoriesAgg] = await Promise.all([
    Job.countDocuments({ status: 'approved', isActive: true, jobType: 'Job' }),
    Job.countDocuments({ status: 'approved', isActive: true, jobType: 'Internship' }),
    Company.countDocuments(),
    User.countDocuments({ role: 'student' }),
    Job.aggregate([
      { $match: { status: 'approved', isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
  ]);

  res.json({
    success: true,
    stats: {
      totalJobs,
      totalInternships,
      totalCompanies,
      totalCandidates,
    },
    categories: categoriesAgg.map((c) => ({ name: c._id, count: c.count })),
  });
});

/**
 * @desc    Submit Contact Us message
 * @route   POST /api/public/contact
 * @access  Public
 */
const submitContact = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;
  if (!name || !email || !subject || !message) {
    throw new ApiError(400, 'All contact fields are required');
  }

  const saved = await ContactMessage.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    subject: subject.trim(),
    message: message.trim(),
  });

  res.status(201).json({
    success: true,
    message: 'Thank you for reaching out! Our team will respond within 24 hours.',
    contact: saved,
  });
});

module.exports = {
  getCompanies,
  getCompanyById,
  getPlatformStats,
  submitContact,
};

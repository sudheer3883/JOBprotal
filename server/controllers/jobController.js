const Job = require('../models/Job');
const Company = require('../models/Company');
const RecruiterProfile = require('../models/RecruiterProfile');
const Application = require('../models/Application');
const SavedJob = require('../models/SavedJob');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { notifyMatchingStudentsForJob } = require('../services/notificationService');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * @desc    Get all approved & active jobs with filtering, search, sorting, and pagination
 * @route   GET /api/jobs
 * @access  Public (Optional Auth)
 */
const getJobs = asyncHandler(async (req, res) => {
  const {
    search,
    title,
    company,
    location,
    category,
    jobType,
    employmentType,
    workMode,
    experienceLevel,
    skills,
    salaryMin,
    salaryMax,
    featured,
    sort = 'latest',
    page = 1,
    limit = 9,
  } = req.query;

  const query = {
    status: 'approved',
    isActive: true,
  };

  const searchTerm = (search || title || '').trim();
  if (searchTerm) {
    const regex = new RegExp(escapeRegex(searchTerm), 'i');
    query.$or = [
      { title: regex },
      { companyName: regex },
      { category: regex },
      { requiredSkills: regex },
      { description: regex },
    ];
  }

  if (company) {
    query.companyName = new RegExp(escapeRegex(company.trim()), 'i');
  }

  if (location) {
    query.location = new RegExp(escapeRegex(location.trim()), 'i');
  }

  if (category && category !== 'All') {
    query.category = new RegExp(`^${escapeRegex(category.trim())}$`, 'i');
  }

  if (jobType && jobType !== 'All') {
    query.jobType = jobType;
  }

  if (employmentType && employmentType !== 'All') {
    query.employmentType = employmentType;
  }

  if (workMode && workMode !== 'All') {
    query.workMode = workMode;
  }

  if (experienceLevel && experienceLevel !== 'All') {
    query.experienceLevel = experienceLevel;
  }

  if (skills) {
    const skillList = skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (skillList.length > 0) {
      query.requiredSkills = {
        $in: skillList.map((s) => new RegExp(escapeRegex(s), 'i')),
      };
    }
  }

  if (salaryMin) {
    query.salaryMax = { $gte: Number(salaryMin) };
  }

  if (salaryMax) {
    query.salaryMin = { $lte: Number(salaryMax) };
  }

  if (featured === 'true') {
    query.featured = true;
  }

  let sortOption = { createdAt: -1 };
  if (sort === 'salary_high') sortOption = { salaryMax: -1, createdAt: -1 };
  if (sort === 'applicants') sortOption = { applicantsCount: -1, createdAt: -1 };
  if (sort === 'oldest') sortOption = { createdAt: 1 };

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 9));
  const skip = (pageNum - 1) * limitNum;

  const [jobs, total] = await Promise.all([
    Job.find(query)
      .populate('company', 'name logo location industry size verified')
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Job.countDocuments(query),
  ]);

  let savedJobIds = new Set();
  let appliedJobIds = new Set();

  if (req.user) {
    const jobIds = jobs.map((j) => j._id);
    const [savedDocs, appliedDocs] = await Promise.all([
      SavedJob.find({ user: req.user._id, job: { $in: jobIds } }).select('job').lean(),
      req.user.role === 'student'
        ? Application.find({ student: req.user._id, job: { $in: jobIds } }).select('job').lean()
        : Promise.resolve([]),
    ]);
    savedJobIds = new Set(savedDocs.map((d) => String(d.job)));
    appliedJobIds = new Set(appliedDocs.map((d) => String(d.job)));
  }

  const enrichedJobs = jobs.map((job) => ({
    ...job,
    isSaved: savedJobIds.has(String(job._id)),
    hasApplied: appliedJobIds.has(String(job._id)),
  }));

  res.json({
    success: true,
    jobs: enrichedJobs,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  });
});

/**
 * @desc    Get single job details + similar jobs
 * @route   GET /api/jobs/:id
 * @access  Public (Optional Auth)
 */
const getJobById = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id)
    .populate('company', 'name logo location industry size website description foundedYear verified')
    .populate('recruiter', 'name email avatar');

  if (!job) {
    throw new ApiError(404, 'Job listing not found');
  }

  const isOwnerOrAdmin =
    req.user && (req.user.role === 'admin' || String(job.recruiter._id) === String(req.user._id));

  if ((job.status !== 'approved' || !job.isActive) && !isOwnerOrAdmin) {
    throw new ApiError(404, 'This job listing is no longer available');
  }

  // Increment view count asynchronously
  Job.updateOne({ _id: job._id }, { $inc: { viewsCount: 1 } }).catch(() => {});

  let isSaved = false;
  let hasApplied = false;
  let applicationStatus = null;

  if (req.user) {
    const [savedDoc, appDoc] = await Promise.all([
      SavedJob.findOne({ user: req.user._id, job: job._id }).lean(),
      req.user.role === 'student'
        ? Application.findOne({ student: req.user._id, job: job._id }).select('status').lean()
        : Promise.resolve(null),
    ]);
    isSaved = Boolean(savedDoc);
    hasApplied = Boolean(appDoc);
    applicationStatus = appDoc?.status || null;
  }

  const similarJobs = await Job.find({
    _id: { $ne: job._id },
    status: 'approved',
    isActive: true,
    $or: [{ category: job.category }, { jobType: job.jobType }],
  })
    .populate('company', 'name logo location')
    .sort({ createdAt: -1 })
    .limit(4)
    .lean();

  res.json({
    success: true,
    job: {
      ...job.toObject(),
      isSaved,
      hasApplied,
      applicationStatus,
    },
    similarJobs,
  });
});

/**
 * @desc    Create a new job or internship posting
 * @route   POST /api/jobs
 * @access  Private (Recruiter)
 */
const createJob = asyncHandler(async (req, res) => {
  const {
    title,
    companyName,
    description,
    responsibilities,
    jobType,
    employmentType,
    workMode,
    category,
    location,
    salaryMin,
    salaryMax,
    salaryCurrency,
    salaryPeriod,
    duration,
    requiredSkills,
    experienceLevel,
    education,
    applicationDeadline,
    openings,
  } = req.body;

  if (!title || !description || !location || !applicationDeadline) {
    throw new ApiError(400, 'Please fill in all required job posting fields');
  }

  let company = await Company.findOne({ owner: req.user._id });
  if (!company) {
    company = await Company.create({
      owner: req.user._id,
      name: companyName || `${req.user.name}'s Company`,
      location,
    });
    await RecruiterProfile.findOneAndUpdate(
      { user: req.user._id },
      { company: company._id },
      { new: true }
    );
  }

  const parsedSkills = Array.isArray(requiredSkills)
    ? requiredSkills.map((s) => s.trim()).filter(Boolean)
    : typeof requiredSkills === 'string'
    ? requiredSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const parsedResponsibilities = Array.isArray(responsibilities)
    ? responsibilities.filter(Boolean)
    : typeof responsibilities === 'string'
    ? responsibilities
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const job = await Job.create({
    recruiter: req.user._id,
    company: company._id,
    title: title.trim(),
    companyName: (companyName && companyName.trim()) || company.name,
    description: description.trim(),
    responsibilities: parsedResponsibilities,
    jobType: jobType === 'Internship' ? 'Internship' : 'Job',
    employmentType: employmentType || (jobType === 'Internship' ? 'Internship' : 'Full-time'),
    workMode: workMode || 'Hybrid',
    category: category || 'Software Engineering',
    location: location.trim(),
    salaryMin: Number(salaryMin) || 0,
    salaryMax: Number(salaryMax) || 0,
    salaryCurrency: salaryCurrency || 'USD',
    salaryPeriod: salaryPeriod || (jobType === 'Internship' ? 'month' : 'year'),
    duration: duration || '',
    requiredSkills: parsedSkills,
    experienceLevel: experienceLevel || 'Fresher / Entry',
    education: education || "Bachelor's Degree or Equivalent",
    applicationDeadline: new Date(applicationDeadline),
    openings: Math.max(1, Number(openings) || 1),
    status: 'approved',
    isActive: true,
  });

  // Notify students with matching skills
  notifyMatchingStudentsForJob(job, req.user._id);

  res.status(201).json({
    success: true,
    message: `${job.jobType} posted successfully`,
    job,
  });
});

/**
 * @desc    Update a job posting
 * @route   PUT /api/jobs/:id
 * @access  Private (Recruiter owner or Admin)
 */
const updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new ApiError(404, 'Job listing not found');
  }

  if (String(job.recruiter) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized to update this job listing');
  }

  const updatableFields = [
    'title',
    'companyName',
    'description',
    'jobType',
    'employmentType',
    'workMode',
    'category',
    'location',
    'salaryMin',
    'salaryMax',
    'salaryCurrency',
    'salaryPeriod',
    'duration',
    'experienceLevel',
    'education',
    'applicationDeadline',
    'openings',
    'isActive',
  ];

  updatableFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      job[field] = req.body[field];
    }
  });

  if (req.body.requiredSkills !== undefined) {
    job.requiredSkills = Array.isArray(req.body.requiredSkills)
      ? req.body.requiredSkills.map((s) => s.trim()).filter(Boolean)
      : String(req.body.requiredSkills)
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
  }

  if (req.body.responsibilities !== undefined) {
    job.responsibilities = Array.isArray(req.body.responsibilities)
      ? req.body.responsibilities.filter(Boolean)
      : String(req.body.responsibilities)
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean);
  }

  await job.save();

  res.json({
    success: true,
    message: 'Job listing updated successfully',
    job,
  });
});

/**
 * @desc    Delete a job posting
 * @route   DELETE /api/jobs/:id
 * @access  Private (Recruiter owner or Admin)
 */
const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new ApiError(404, 'Job listing not found');
  }

  if (String(job.recruiter) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized to delete this job listing');
  }

  await Promise.all([
    Application.deleteMany({ job: job._id }),
    SavedJob.deleteMany({ job: job._id }),
    Job.deleteOne({ _id: job._id }),
  ]);

  res.json({
    success: true,
    message: 'Job listing deleted successfully',
  });
});

/**
 * @desc    Activate or deactivate a job posting
 * @route   PATCH /api/jobs/:id/toggle-active
 * @access  Private (Recruiter owner)
 */
const toggleJobActive = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new ApiError(404, 'Job listing not found');
  }

  if (String(job.recruiter) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized to update this job');
  }

  job.isActive = !job.isActive;
  await job.save();

  res.json({
    success: true,
    message: `Job listing ${job.isActive ? 'activated' : 'deactivated'}`,
    job,
  });
});

/**
 * @desc    Get logged-in recruiter's own job postings
 * @route   GET /api/jobs/recruiter/my-jobs
 * @access  Private (Recruiter)
 */
const getRecruiterJobs = asyncHandler(async (req, res) => {
  const { jobType, status, search } = req.query;
  const query = { recruiter: req.user._id };

  if (jobType && jobType !== 'All') query.jobType = jobType;
  if (status && status !== 'All') query.status = status;
  if (search) query.title = new RegExp(escapeRegex(search.trim()), 'i');

  const jobs = await Job.find(query)
    .populate('company', 'name logo')
    .sort({ createdAt: -1 })
    .lean();

  res.json({
    success: true,
    jobs,
  });
});

/**
 * @desc    Report an inappropriate job posting
 * @route   POST /api/jobs/:id/report
 * @access  Private
 */
const reportJob = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  if (!reason || !reason.trim()) {
    throw new ApiError(400, 'Please provide a reason for reporting this listing');
  }

  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new ApiError(404, 'Job listing not found');
  }

  const alreadyReported = job.reports.some((r) => String(r.user) === String(req.user._id));
  if (alreadyReported) {
    throw new ApiError(400, 'You have already reported this job listing');
  }

  job.reports.push({ user: req.user._id, reason: reason.trim() });
  await job.save();

  res.json({
    success: true,
    message: 'Listing reported. Our moderation team will review it shortly.',
  });
});

module.exports = {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  toggleJobActive,
  getRecruiterJobs,
  reportJob,
};

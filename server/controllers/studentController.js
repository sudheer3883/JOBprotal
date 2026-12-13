const StudentProfile = require('../models/StudentProfile');
const User = require('../models/User');
const Application = require('../models/Application');
const SavedJob = require('../models/SavedJob');
const Job = require('../models/Job');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { uploadBuffer, deleteUploadedFile } = require('../services/fileService');

/**
 * Ensure a student profile document exists for the authenticated user.
 */
const ensureStudentProfile = async (user) => {
  let profile = await StudentProfile.findOne({ user: user._id });
  if (!profile) {
    profile = await StudentProfile.create({
      user: user._id,
      fullName: user.name,
      email: user.email,
      profilePicture: user.avatar || '',
    });
  }
  return profile;
};

/**
 * @desc    Get student profile
 * @route   GET /api/students/profile
 * @access  Private (Student)
 */
const getProfile = asyncHandler(async (req, res) => {
  const profile = await ensureStudentProfile(req.user);
  res.json({
    success: true,
    profile,
  });
});

/**
 * @desc    Update student profile (supports optional profile picture file)
 * @route   PUT /api/students/profile
 * @access  Private (Student)
 */
const updateProfile = asyncHandler(async (req, res) => {
  const profile = await ensureStudentProfile(req.user);

  const parseJsonField = (val, fallback) => {
    if (val === undefined) return fallback;
    if (typeof val === 'string') {
      try {
        return JSON.parse(val);
      } catch {
        return fallback;
      }
    }
    return val;
  };

  const fields = [
    'fullName',
    'phone',
    'location',
    'headline',
    'portfolioUrl',
    'linkedinUrl',
    'githubUrl',
    'aboutMe',
    'emailNotifications',
  ];

  fields.forEach((field) => {
    if (req.body[field] !== undefined) {
      profile[field] = req.body[field];
    }
  });

  if (req.body.skills !== undefined) {
    if (Array.isArray(req.body.skills)) {
      profile.skills = req.body.skills.map((s) => String(s).trim()).filter(Boolean);
    } else if (typeof req.body.skills === 'string') {
      try {
        const parsed = JSON.parse(req.body.skills);
        profile.skills = Array.isArray(parsed)
          ? parsed.map((s) => String(s).trim()).filter(Boolean)
          : req.body.skills.split(',').map((s) => s.trim()).filter(Boolean);
      } catch {
        profile.skills = req.body.skills.split(',').map((s) => s.trim()).filter(Boolean);
      }
    }
  }

  if (req.body.education !== undefined) {
    profile.education = parseJsonField(req.body.education, profile.education);
  }

  if (req.body.experience !== undefined) {
    profile.experience = parseJsonField(req.body.experience, profile.experience);
  }

  if (req.file) {
    if (profile.profilePicturePublicId) {
      await deleteUploadedFile(profile.profilePicturePublicId, 'image');
    }
    const uploaded = await uploadBuffer(req.file, 'jobify/avatars', 'image');
    profile.profilePicture = uploaded.url;
    profile.profilePicturePublicId = uploaded.publicId;
  }

  await profile.save();

  // Keep core User name & avatar in sync
  await User.findByIdAndUpdate(req.user._id, {
    name: profile.fullName,
    avatar: profile.profilePicture,
  });

  res.json({
    success: true,
    message: 'Profile updated successfully',
    profile,
  });
});

/**
 * @desc    Upload or replace student PDF resume
 * @route   POST /api/students/resume
 * @access  Private (Student)
 */
const uploadResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please attach a PDF resume file');
  }

  const profile = await ensureStudentProfile(req.user);

  if (profile.resumePublicId) {
    await deleteUploadedFile(profile.resumePublicId, 'raw');
  }

  const uploaded = await uploadBuffer(req.file, 'jobify/resumes', 'raw');

  profile.resumeUrl = uploaded.url;
  profile.resumePublicId = uploaded.publicId;
  profile.resumeOriginalName = req.file.originalname;
  profile.resumeUploadedAt = new Date();
  await profile.save();

  res.json({
    success: true,
    message: 'Resume uploaded successfully',
    profile,
  });
});

/**
 * @desc    Delete student resume
 * @route   DELETE /api/students/resume
 * @access  Private (Student)
 */
const deleteResume = asyncHandler(async (req, res) => {
  const profile = await ensureStudentProfile(req.user);

  if (profile.resumePublicId) {
    await deleteUploadedFile(profile.resumePublicId, 'raw');
  }

  profile.resumeUrl = '';
  profile.resumePublicId = '';
  profile.resumeOriginalName = '';
  profile.resumeUploadedAt = null;
  await profile.save();

  res.json({
    success: true,
    message: 'Resume removed successfully',
    profile,
  });
});

/**
 * @desc    Get student dashboard analytics and job recommendations
 * @route   GET /api/students/dashboard
 * @access  Private (Student)
 */
const getDashboard = asyncHandler(async (req, res) => {
  const profile = await ensureStudentProfile(req.user);

  const [applications, savedCount] = await Promise.all([
    Application.find({ student: req.user._id })
      .populate('job', 'title companyName location jobType workMode')
      .populate('company', 'name logo')
      .sort({ createdAt: -1 })
      .lean(),
    SavedJob.countDocuments({ user: req.user._id }),
  ]);

  const totalApplications = applications.length;
  const pendingApplications = applications.filter((a) =>
    ['Applied', 'Under Review'].includes(a.status)
  ).length;
  const shortlistedApplications = applications.filter((a) =>
    ['Shortlisted', 'Interview Scheduled', 'Selected'].includes(a.status)
  ).length;
  const rejectedApplications = applications.filter((a) => a.status === 'Rejected').length;

  // Build 6-month application activity chart
  const now = new Date();
  const monthlyMap = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const label = d.toLocaleString('en-US', { month: 'short' });
    monthlyMap.push({
      key: `${d.getFullYear()}-${d.getMonth()}`,
      month: label,
      applications: 0,
      shortlisted: 0,
    });
  }

  applications.forEach((app) => {
    const dt = new Date(app.createdAt);
    const key = `${dt.getFullYear()}-${dt.getMonth()}`;
    const bucket = monthlyMap.find((m) => m.key === key);
    if (bucket) {
      bucket.applications += 1;
      if (['Shortlisted', 'Interview Scheduled', 'Selected'].includes(app.status)) {
        bucket.shortlisted += 1;
      }
    }
  });

  // Recommend active jobs matching student skills (excluding already applied)
  const appliedJobIds = applications.map((a) => a.job?._id).filter(Boolean);
  const recQuery = {
    status: 'approved',
    isActive: true,
    _id: { $nin: appliedJobIds },
  };

  if (profile.skills && profile.skills.length > 0) {
    recQuery.requiredSkills = {
      $in: profile.skills.map((s) => new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')),
    };
  }

  let recommendations = await Job.find(recQuery)
    .populate('company', 'name logo location')
    .sort({ createdAt: -1 })
    .limit(4)
    .lean();

  if (recommendations.length < 4) {
    const existingIds = [...appliedJobIds, ...recommendations.map((r) => r._id)];
    const fallback = await Job.find({
      status: 'approved',
      isActive: true,
      _id: { $nin: existingIds },
    })
      .populate('company', 'name logo location')
      .sort({ featured: -1, createdAt: -1 })
      .limit(4 - recommendations.length)
      .lean();
    recommendations = [...recommendations, ...fallback];
  }

  res.json({
    success: true,
    stats: {
      totalApplications,
      pendingApplications,
      shortlistedApplications,
      rejectedApplications,
      savedJobsCount: savedCount,
    },
    activityChart: monthlyMap.map(({ month, applications: apps, shortlisted }) => ({
      month,
      applications: apps,
      shortlisted,
    })),
    recentApplications: applications.slice(0, 5),
    recommendations,
    profileCompleteness: computeProfileCompleteness(profile),
  });
});

const computeProfileCompleteness = (profile) => {
  let score = 20; // account basics
  if (profile.phone) score += 10;
  if (profile.location) score += 10;
  if (profile.aboutMe) score += 15;
  if (profile.skills?.length > 0) score += 15;
  if (profile.education?.length > 0) score += 10;
  if (profile.resumeUrl) score += 20;
  return Math.min(100, score);
};

module.exports = {
  getProfile,
  updateProfile,
  uploadResume,
  deleteResume,
  getDashboard,
};

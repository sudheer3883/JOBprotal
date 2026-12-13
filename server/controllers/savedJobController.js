const SavedJob = require('../models/SavedJob');
const Job = require('../models/Job');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * @desc    Save a job (or toggle if already saved)
 * @route   POST /api/saved-jobs
 * @access  Private
 */
const saveJob = asyncHandler(async (req, res) => {
  const { jobId } = req.body;
  if (!jobId) {
    throw new ApiError(400, 'Job ID is required');
  }

  const job = await Job.findById(jobId);
  if (!job) {
    throw new ApiError(404, 'Job not found');
  }

  const existing = await SavedJob.findOne({ user: req.user._id, job: jobId });
  if (existing) {
    return res.json({
      success: true,
      message: 'Job is already saved',
      savedJob: existing,
    });
  }

  const savedJob = await SavedJob.create({
    user: req.user._id,
    job: jobId,
  });

  res.status(201).json({
    success: true,
    message: 'Job saved to your bookmarks',
    savedJob,
  });
});

/**
 * @desc    Get saved jobs for authenticated user
 * @route   GET /api/saved-jobs
 * @access  Private
 */
const getSavedJobs = asyncHandler(async (req, res) => {
  const savedJobs = await SavedJob.find({ user: req.user._id })
    .populate({
      path: 'job',
      populate: { path: 'company', select: 'name logo location industry' },
    })
    .sort({ createdAt: -1 })
    .lean();

  // Filter out any deleted jobs safely
  const validSaved = savedJobs.filter((item) => item.job !== null);

  res.json({
    success: true,
    savedJobs: validSaved,
  });
});

/**
 * @desc    Remove a saved job by SavedJob _id or Job _id
 * @route   DELETE /api/saved-jobs/:id
 * @access  Private
 */
const removeSavedJob = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const deleted = await SavedJob.findOneAndDelete({
    user: req.user._id,
    $or: [{ _id: id }, { job: id }],
  });

  if (!deleted) {
    throw new ApiError(404, 'Saved job entry not found');
  }

  res.json({
    success: true,
    message: 'Removed from saved jobs',
  });
});

module.exports = {
  saveJob,
  getSavedJobs,
  removeSavedJob,
};

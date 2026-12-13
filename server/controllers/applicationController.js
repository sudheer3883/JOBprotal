const Application = require('../models/Application');
const Job = require('../models/Job');
const StudentProfile = require('../models/StudentProfile');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { createNotification } = require('../services/notificationService');
const { uploadBuffer } = require('../services/fileService');

/**
 * @desc    Apply for a job or internship
 * @route   POST /api/applications
 * @access  Private (Student)
 */
const applyToJob = asyncHandler(async (req, res) => {
  const { jobId, coverLetter, phone } = req.body;

  if (!jobId) {
    throw new ApiError(400, 'Job ID is required');
  }

  const job = await Job.findById(jobId);
  if (!job || job.status !== 'approved' || !job.isActive) {
    throw new ApiError(404, 'This job is not accepting applications right now');
  }

  if (job.applicationDeadline && new Date(job.applicationDeadline) < new Date()) {
    throw new ApiError(400, 'The application deadline for this role has passed');
  }

  const existing = await Application.findOne({ job: job._id, student: req.user._id });
  if (existing) {
    throw new ApiError(409, 'You have already applied for this position');
  }

  let profile = await StudentProfile.findOne({ user: req.user._id });
  if (!profile) {
    profile = await StudentProfile.create({
      user: req.user._id,
      fullName: req.user.name,
      email: req.user.email,
    });
  }

  let resumeUrl = profile.resumeUrl;
  let resumeOriginalName = profile.resumeOriginalName || 'Resume.pdf';

  if (req.file) {
    const uploaded = await uploadBuffer(req.file, 'jobify/resumes', 'raw');
    resumeUrl = uploaded.url;
    resumeOriginalName = req.file.originalname;
  }

  if (!resumeUrl) {
    throw new ApiError(400, 'Please upload a PDF resume in your profile or attach one to apply');
  }

  const application = await Application.create({
    job: job._id,
    student: req.user._id,
    studentProfile: profile._id,
    recruiter: job.recruiter,
    company: job.company,
    studentName: profile.fullName || req.user.name,
    studentEmail: profile.email || req.user.email,
    studentPhone: phone || profile.phone || '',
    resumeUrl,
    resumeOriginalName,
    coverLetter: coverLetter || '',
    status: 'Applied',
    statusHistory: [{ status: 'Applied', note: 'Application submitted by candidate' }],
  });

  await Job.updateOne({ _id: job._id }, { $inc: { applicantsCount: 1 } });

  // Notify recruiter and confirm to student
  await Promise.all([
    createNotification({
      recipient: job.recruiter,
      sender: req.user._id,
      type: 'application_received',
      title: 'New Application Received',
      message: `${application.studentName} applied for ${job.title}`,
      link: '/recruiter/applications',
      relatedJob: job._id,
      relatedApplication: application._id,
    }),
    createNotification({
      recipient: req.user._id,
      sender: job.recruiter,
      type: 'application_submitted',
      title: 'Application Submitted',
      message: `Your application for ${job.title} at ${job.companyName} was sent successfully.`,
      link: '/student/applications',
      relatedJob: job._id,
      relatedApplication: application._id,
    }),
  ]);

  res.status(201).json({
    success: true,
    message: 'Application submitted successfully',
    application,
  });
});

/**
 * @desc    Get logged-in student's applications
 * @route   GET /api/applications/student
 * @access  Private (Student)
 */
const getStudentApplications = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const query = { student: req.user._id };
  if (status && status !== 'All') {
    query.status = status;
  }

  const applications = await Application.find(query)
    .populate({
      path: 'job',
      select: 'title companyName location jobType employmentType workMode salaryMin salaryMax salaryCurrency salaryPeriod applicationDeadline isActive',
    })
    .populate('company', 'name logo location')
    .sort({ createdAt: -1 })
    .lean();

  res.json({
    success: true,
    applications,
  });
});

/**
 * @desc    Get applications received by logged-in recruiter
 * @route   GET /api/applications/recruiter
 * @access  Private (Recruiter)
 */
const getRecruiterApplications = asyncHandler(async (req, res) => {
  const { jobId, status, search } = req.query;
  const query = { recruiter: req.user._id };

  if (jobId && jobId !== 'All') query.job = jobId;
  if (status && status !== 'All') query.status = status;
  if (search) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [{ studentName: regex }, { studentEmail: regex }];
  }

  const applications = await Application.find(query)
    .populate('job', 'title jobType location workMode category')
    .populate('studentProfile', 'fullName profilePicture phone location headline skills education experience portfolioUrl linkedinUrl githubUrl aboutMe resumeUrl')
    .sort({ createdAt: -1 })
    .lean();

  res.json({
    success: true,
    applications,
  });
});

/**
 * @desc    Get single application details
 * @route   GET /api/applications/:id
 * @access  Private (Student owner, Recruiter owner, or Admin)
 */
const getApplicationById = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id)
    .populate('job')
    .populate('company', 'name logo location industry')
    .populate('studentProfile');

  if (!application) {
    throw new ApiError(404, 'Application not found');
  }

  const isAuthorized =
    req.user.role === 'admin' ||
    String(application.student) === String(req.user._id) ||
    String(application.recruiter) === String(req.user._id);

  if (!isAuthorized) {
    throw new ApiError(403, 'Not authorized to view this application');
  }

  res.json({
    success: true,
    application,
  });
});

/**
 * @desc    Update application status and optional interview details
 * @route   PATCH /api/applications/:id/status
 * @access  Private (Recruiter owner or Admin)
 */
const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { status, interviewDetails, recruiterNotes, note } = req.body;

  const validStatuses = ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'];
  if (!validStatuses.includes(status)) {
    throw new ApiError(400, 'Invalid application status');
  }

  const application = await Application.findById(req.params.id).populate('job', 'title companyName');
  if (!application) {
    throw new ApiError(404, 'Application not found');
  }

  if (String(application.recruiter) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized to update this application');
  }

  application.status = status;

  if (recruiterNotes !== undefined) {
    application.recruiterNotes = recruiterNotes;
  }

  if (interviewDetails) {
    application.interviewDetails = {
      date: interviewDetails.date || application.interviewDetails?.date || '',
      time: interviewDetails.time || application.interviewDetails?.time || '',
      mode: interviewDetails.mode || application.interviewDetails?.mode || '',
      linkOrLocation: interviewDetails.linkOrLocation || application.interviewDetails?.linkOrLocation || '',
      notes: interviewDetails.notes || application.interviewDetails?.notes || '',
    };
  }

  application.statusHistory.push({
    status,
    note: note || `Status updated to ${status}`,
    updatedAt: new Date(),
  });

  await application.save();

  // Map notification type & message
  let notifType = 'application_status';
  let notifTitle = `Application Status: ${status}`;
  let notifMessage = `Your application for ${application.job?.title || 'a position'} at ${application.job?.companyName || 'Company'} is now ${status}.`;

  if (status === 'Shortlisted') {
    notifType = 'application_shortlisted';
    notifTitle = 'You Have Been Shortlisted!';
  } else if (status === 'Rejected') {
    notifType = 'application_rejected';
    notifTitle = 'Application Update';
  } else if (status === 'Interview Scheduled') {
    notifType = 'interview_scheduled';
    notifTitle = 'Interview Scheduled!';
    if (application.interviewDetails?.date) {
      notifMessage = `Interview scheduled for ${application.job?.title} on ${application.interviewDetails.date} at ${application.interviewDetails.time || 'TBD'} (${application.interviewDetails.mode || 'Online'}).`;
    }
  } else if (status === 'Selected') {
    notifTitle = 'Congratulations! Offer / Selection';
  }

  await createNotification({
    recipient: application.student,
    sender: req.user._id,
    type: notifType,
    title: notifTitle,
    message: notifMessage,
    link: '/student/applications',
    relatedJob: application.job?._id,
    relatedApplication: application._id,
  });

  res.json({
    success: true,
    message: `Application status updated to ${status}`,
    application,
  });
});

/**
 * @desc    Withdraw an application
 * @route   DELETE /api/applications/:id
 * @access  Private (Student owner)
 */
const withdrawApplication = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id);
  if (!application) {
    throw new ApiError(404, 'Application not found');
  }

  if (String(application.student) !== String(req.user._id)) {
    throw new ApiError(403, 'Not authorized to withdraw this application');
  }

  await Application.deleteOne({ _id: application._id });
  await Job.updateOne(
    { _id: application.job, applicantsCount: { $gt: 0 } },
    { $inc: { applicantsCount: -1 } }
  );

  res.json({
    success: true,
    message: 'Application withdrawn successfully',
  });
});

module.exports = {
  applyToJob,
  getStudentApplications,
  getRecruiterApplications,
  getApplicationById,
  updateApplicationStatus,
  withdrawApplication,
};

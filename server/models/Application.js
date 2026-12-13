const mongoose = require('mongoose');

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'],
      required: true,
    },
    note: {
      type: String,
      default: '',
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    studentProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'StudentProfile',
    },
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    studentName: {
      type: String,
      required: true,
      trim: true,
    },
    studentEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    studentPhone: {
      type: String,
      default: '',
    },
    resumeUrl: {
      type: String,
      required: [true, 'Resume is required to apply'],
    },
    resumeOriginalName: {
      type: String,
      default: 'Resume.pdf',
    },
    coverLetter: {
      type: String,
      trim: true,
      maxlength: 2500,
      default: '',
    },
    status: {
      type: String,
      enum: ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'],
      default: 'Applied',
    },
    interviewDetails: {
      date: { type: String, default: '' },
      time: { type: String, default: '' },
      mode: { type: String, enum: ['', 'Video Call', 'Phone', 'In-Person', 'Technical Assessment'], default: '' },
      linkOrLocation: { type: String, default: '' },
      notes: { type: String, default: '' },
    },
    recruiterNotes: {
      type: String,
      default: '',
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: () => [{ status: 'Applied', note: 'Application submitted' }],
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate applications for the same job by the same student
applicationSchema.index({ job: 1, student: 1 }, { unique: true });
applicationSchema.index({ student: 1, createdAt: -1 });
applicationSchema.index({ recruiter: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model('Application', applicationSchema);

const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const jobSchema = new mongoose.Schema(
  {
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
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: 140,
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
    },
    responsibilities: {
      type: [String],
      default: [],
    },
    jobType: {
      type: String,
      enum: ['Job', 'Internship'],
      default: 'Job',
      required: true,
    },
    employmentType: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance'],
      default: 'Full-time',
    },
    workMode: {
      type: String,
      enum: ['Remote', 'Hybrid', 'On-site'],
      default: 'Hybrid',
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      default: 'Software Engineering',
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    salaryMin: {
      type: Number,
      default: 0,
    },
    salaryMax: {
      type: Number,
      default: 0,
    },
    salaryCurrency: {
      type: String,
      default: 'USD',
    },
    salaryPeriod: {
      type: String,
      enum: ['year', 'month', 'hour'],
      default: 'year',
    },
    duration: {
      type: String,
      trim: true,
      default: '',
    },
    requiredSkills: {
      type: [String],
      default: [],
    },
    experienceLevel: {
      type: String,
      enum: ['Fresher / Entry', 'Junior (1-2 yrs)', 'Mid-Level (2-5 yrs)', 'Senior (5+ yrs)', 'Lead / Principal'],
      default: 'Fresher / Entry',
    },
    education: {
      type: String,
      trim: true,
      default: "Bachelor's Degree or Equivalent",
    },
    applicationDeadline: {
      type: Date,
      required: [true, 'Application deadline is required'],
    },
    openings: {
      type: Number,
      default: 1,
      min: 1,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'approved',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    applicantsCount: {
      type: Number,
      default: 0,
    },
    viewsCount: {
      type: Number,
      default: 0,
    },
    reports: {
      type: [reportSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

jobSchema.index({ title: 'text', companyName: 'text', location: 'text', category: 'text', requiredSkills: 'text' });
jobSchema.index({ jobType: 1, status: 1, isActive: 1, createdAt: -1 });
jobSchema.index({ category: 1, workMode: 1, experienceLevel: 1 });
jobSchema.index({ recruiter: 1, createdAt: -1 });

module.exports = mongoose.model('Job', jobSchema);

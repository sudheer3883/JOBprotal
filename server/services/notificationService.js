const Notification = require('../models/Notification');
const StudentProfile = require('../models/StudentProfile');

/**
 * Create a single notification record safely without interrupting primary flows.
 */
const createNotification = async ({
  recipient,
  sender = null,
  type = 'system',
  title,
  message,
  link = '',
  relatedJob = null,
  relatedApplication = null,
}) => {
  try {
    return await Notification.create({
      recipient,
      sender,
      type,
      title,
      message,
      link,
      relatedJob,
      relatedApplication,
    });
  } catch (error) {
    console.warn('Notification creation failed:', error.message);
    return null;
  }
};

/**
 * Notify students whose skills overlap with a newly approved job posting.
 */
const notifyMatchingStudentsForJob = async (job, senderId) => {
  try {
    if (!job.requiredSkills || job.requiredSkills.length === 0) return;

    const skillRegexes = job.requiredSkills.map((s) => new RegExp(`^${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'));
    const matchedStudents = await StudentProfile.find({
      skills: { $in: skillRegexes },
    })
      .select('user')
      .limit(25);

    if (!matchedStudents.length) return;

    const docs = matchedStudents.map((profile) => ({
      recipient: profile.user,
      sender: senderId,
      type: 'job_match',
      title: `New ${job.jobType} Match: ${job.title}`,
      message: `${job.companyName} posted a ${job.jobType.toLowerCase()} in ${job.location} matching your skills.`,
      link: job.jobType === 'Internship' ? `/internships/${job._id}` : `/jobs/${job._id}`,
      relatedJob: job._id,
    }));

    await Notification.insertMany(docs);
  } catch (error) {
    console.warn('Skill match notification warning:', error.message);
  }
};

module.exports = { createNotification, notifyMatchingStudentsForJob };

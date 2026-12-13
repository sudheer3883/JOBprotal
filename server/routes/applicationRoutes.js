const express = require('express');
const router = express.Router();
const {
  applyToJob,
  getStudentApplications,
  getRecruiterApplications,
  getApplicationById,
  updateApplicationStatus,
  withdrawApplication,
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadResume } = require('../middleware/uploadMiddleware');

router.post('/', protect, authorize('student'), uploadResume.single('resume'), applyToJob);
router.get('/student', protect, authorize('student'), getStudentApplications);
router.get('/recruiter', protect, authorize('recruiter'), getRecruiterApplications);
router.get('/:id', protect, getApplicationById);
router.patch('/:id/status', protect, authorize('recruiter', 'admin'), updateApplicationStatus);
router.delete('/:id', protect, authorize('student'), withdrawApplication);

module.exports = router;

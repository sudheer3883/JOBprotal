const express = require('express');
const router = express.Router();
const {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  toggleJobActive,
  getRecruiterJobs,
  reportJob,
} = require('../controllers/jobController');
const { protect, optionalAuth, authorize } = require('../middleware/authMiddleware');

router.get('/', optionalAuth, getJobs);
router.get('/recruiter/my-jobs', protect, authorize('recruiter'), getRecruiterJobs);
router.get('/:id', optionalAuth, getJobById);
router.post('/', protect, authorize('recruiter'), createJob);
router.put('/:id', protect, authorize('recruiter', 'admin'), updateJob);
router.delete('/:id', protect, authorize('recruiter', 'admin'), deleteJob);
router.patch('/:id/toggle-active', protect, authorize('recruiter', 'admin'), toggleJobActive);
router.post('/:id/report', protect, reportJob);

module.exports = router;

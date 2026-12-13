const express = require('express');
const router = express.Router();
const {
  getDashboard,
  getUsers,
  toggleUserStatus,
  deleteUser,
  getCompanies,
  toggleCompanyVerify,
  getJobs,
  updateJobStatus,
  dismissJobReports,
  deleteJob,
  getContactMessages,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboard);
router.get('/users', getUsers);
router.patch('/users/:id/status', toggleUserStatus);
router.delete('/users/:id', deleteUser);
router.get('/companies', getCompanies);
router.patch('/companies/:id/verify', toggleCompanyVerify);
router.get('/jobs', getJobs);
router.patch('/jobs/:id/status', updateJobStatus);
router.patch('/jobs/:id/dismiss-reports', dismissJobReports);
router.delete('/jobs/:id', deleteJob);
router.get('/contacts', getContactMessages);

module.exports = router;

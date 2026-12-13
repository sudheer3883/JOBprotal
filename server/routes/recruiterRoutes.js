const express = require('express');
const router = express.Router();
const {
  getProfile,
  updateProfile,
  getDashboard,
  getCandidates,
} = require('../controllers/recruiterController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadImage } = require('../middleware/uploadMiddleware');

router.use(protect, authorize('recruiter'));

router.get('/dashboard', getDashboard);
router.get('/profile', getProfile);
router.put('/profile', uploadImage.single('logo'), updateProfile);
router.get('/candidates', getCandidates);

module.exports = router;

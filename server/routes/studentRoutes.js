const express = require('express');
const router = express.Router();
const {
  getProfile,
  updateProfile,
  uploadResume,
  deleteResume,
  getDashboard,
} = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadImage, uploadResume: multerPdf } = require('../middleware/uploadMiddleware');

router.use(protect, authorize('student'));

router.get('/dashboard', getDashboard);
router.get('/profile', getProfile);
router.put('/profile', uploadImage.single('profilePicture'), updateProfile);
router.post('/resume', multerPdf.single('resume'), uploadResume);
router.delete('/resume', deleteResume);

module.exports = router;

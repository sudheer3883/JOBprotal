const express = require('express');
const router = express.Router();
const {
  getCompanies,
  getCompanyById,
  getPlatformStats,
  submitContact,
} = require('../controllers/publicController');

router.get('/companies', getCompanies);
router.get('/companies/:id', getCompanyById);
router.get('/stats', getPlatformStats);
router.post('/contact', submitContact);

module.exports = router;

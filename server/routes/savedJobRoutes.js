const express = require('express');
const router = express.Router();
const { saveJob, getSavedJobs, removeSavedJob } = require('../controllers/savedJobController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/', saveJob);
router.get('/', getSavedJobs);
router.delete('/:id', removeSavedJob);

module.exports = router;

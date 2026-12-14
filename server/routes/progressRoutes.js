const express = require('express');
const {
  getProgressSummary,
  exportProgressData,
} = require('../controllers/progressController');

const router = express.Router();

router.get('/summary', getProgressSummary);
router.get('/export', exportProgressData);

module.exports = router;

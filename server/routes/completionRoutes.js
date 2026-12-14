const express = require('express');
const {
  getCompletions,
  createCompletion,
  deleteCompletion,
} = require('../controllers/completionController');
const { validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.route('/').get(getCompletions).post(createCompletion);

router.route('/:id').delete(validateObjectId('id'), deleteCompletion);

module.exports = router;

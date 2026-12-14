const express = require('express');
const {
  getHabits,
  getHabitById,
  createHabit,
  updateHabit,
  deleteHabit,
} = require('../controllers/habitController');
const {
  validateObjectId,
  validateHabitPayload,
} = require('../middleware/validateMiddleware');

const router = express.Router();

router
  .route('/')
  .get(getHabits)
  .post(validateHabitPayload(false), createHabit);

router
  .route('/:id')
  .get(validateObjectId('id'), getHabitById)
  .put(validateObjectId('id'), validateHabitPayload(true), updateHabit)
  .delete(validateObjectId('id'), deleteHabit);

module.exports = router;

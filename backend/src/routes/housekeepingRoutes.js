const express = require('express');
const {
  getTasks,
  updateTaskStatus,
  createTask
} = require('../controllers/housekeepingController');

const router = express.Router();

const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
  .get(getTasks)
  .post(authorize('admin', 'receptionist'), createTask);

router.put('/:id', updateTaskStatus);

module.exports = router;

const express = require('express');
const {
  getStaff,
  addStaff,
  updateStaff,
  deleteStaff
} = require('../controllers/staffController');

const router = express.Router();

const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.use(authorize('admin')); // Only admins can manage staff

router.route('/')
  .get(getStaff)
  .post(addStaff);

router.route('/:id')
  .put(updateStaff)
  .delete(deleteStaff);

module.exports = router;

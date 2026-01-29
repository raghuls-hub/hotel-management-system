const express = require('express');
const {
  getRooms,
  getRoom,
  createRoom,
  updateRoom,
  deleteRoom
} = require('../controllers/roomController');

const router = express.Router();

const { protect, authorize } = require('../middleware/authMiddleware');

// All routes here are protected
router.use(protect);

router
  .route('/')
  .get(getRooms)
  .post(authorize('admin'), createRoom);

router
  .route('/:id')
  .get(getRoom)
  .put(authorize('admin', 'receptionist'), updateRoom)
  .delete(authorize('admin'), deleteRoom);

module.exports = router;

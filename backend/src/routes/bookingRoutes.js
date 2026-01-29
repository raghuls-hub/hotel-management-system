const express = require('express');
const {
  getBookings,
  createBooking,
  checkIn,
  checkOut,
  cancelBooking
} = require('../controllers/bookingController');

const router = express.Router();

const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
  .get(getBookings)
  .post(createBooking);

router.put('/:id/checkin', checkIn);
router.put('/:id/checkout', checkOut);
router.put('/:id/cancel', cancelBooking);

module.exports = router;

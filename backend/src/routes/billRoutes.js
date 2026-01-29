const express = require('express');
const {
  generateBill,
  payBill,
  getBillByBooking
} = require('../controllers/billController');

const router = express.Router();

const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/generate', generateBill);
router.put('/:id/pay', payBill);
router.get('/booking/:bookingId', getBillByBooking);

module.exports = router;

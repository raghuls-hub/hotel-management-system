const express = require('express');
const {
  getGuests,
  getGuest,
  createGuest,
  updateGuest
} = require('../controllers/guestController');

const router = express.Router();

const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router
  .route('/')
  .get(getGuests)
  .post(createGuest);

router
  .route('/:id')
  .get(getGuest)
  .put(updateGuest);

module.exports = router;

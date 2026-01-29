const Booking = require('../models/Booking');
const Room = require('../models/Room');
const Guest = require('../models/Guest');

// @desc    Get all bookings
// @route   GET /api/bookings
// @access  Private
exports.getBookings = async (req, res) => {
  try {
    const bookings = await Booking.find().populate('guest').populate('room');
    res.status(200).json({ success: true, count: bookings.length, data: bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Create new booking
// @route   POST /api/bookings
// @access  Private
exports.createBooking = async (req, res) => {
  try {
    const { guest, room, checkInDate, checkOutDate} = req.body;

    // Check if room is available for the given dates
    const existingBookings = await Booking.find({
      room,
      status: { $in: ['Confirmed', 'In-House'] },
      $or: [
        { checkInDate: { $lt: checkOutDate, $gte: checkInDate } },
        { checkOutDate: { $gt: checkInDate, $lte: checkOutDate } },
        { checkInDate: { $lte: checkInDate }, checkOutDate: { $gte: checkOutDate } }
      ]
    });

    if (existingBookings.length > 0) {
      return res.status(400).json({ success: false, message: 'Room is already booked for these dates' });
    }

    // Get room price
    const roomDetails = await Room.findById(room);
    if (!roomDetails) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }

    // Calculate nights
    const start = new Date(checkInDate);
    const end = new Date(checkOutDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1; // Minimum 1 day

    const calculatedTotalAmount = (roomDetails.price * diffDays);
    console.log(calculatedTotalAmount);
    
    const booking = await Booking.create({
      guest,
      room,
      checkInDate,
      checkOutDate,
      totalAmount: calculatedTotalAmount
    });

    res.status(201).json({ success: true, data: booking });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc    Check-in guest
// @route   PUT /api/bookings/:id/checkin
// @access  Private
exports.checkIn = async (req, res) => {
  try {
    let booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Update booking status
    booking.status = 'In-House';
    await booking.save();

    // Update room status
    await Room.findByIdAndUpdate(booking.room, { status: 'Occupied' });

    res.status(200).json({ success: true, data: booking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Check-out guest
// @route   PUT /api/bookings/:id/checkout
// @access  Private
exports.checkOut = async (req, res) => {
  try {
    let booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Update booking status
    booking.status = 'Completed';
    await booking.save();

    // Update room status to Vacant and Dirty (needs housekeeping)
    await Room.findByIdAndUpdate(booking.room, { status: 'Vacant', cleaningStatus: 'Dirty' });

    // Auto-create housekeeping task
    const Housekeeping = require('../models/Housekeeping');
    await Housekeeping.create({
      room: booking.room,
      task: 'Standard Cleaning - Post Checkout',
      priority: 'Medium',
      status: 'Pending'
    });

    res.status(200).json({ success: true, data: booking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
exports.cancelBooking = async (req, res) => {
  try {
    let booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    booking.status = 'Cancelled';
    await booking.save();

    res.status(200).json({ success: true, data: booking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

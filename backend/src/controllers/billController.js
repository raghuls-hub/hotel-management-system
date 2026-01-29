const Bill = require('../models/Bill');
const Booking = require('../models/Booking');

// @desc    Generate bill for booking
// @route   POST /api/bills/generate
// @access  Private
exports.generateBill = async (req, res) => {
  try {
    const { bookingId, discountAmount = 0 } = req.body;

    const booking = await Booking.findById(bookingId).populate('guest');
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const baseAmount = booking.totalAmount;
    const taxAmount = baseAmount * 0.12; // 12% tax simulation
    const totalAmount = baseAmount + taxAmount - discountAmount;

    const bill = await Bill.create({
      booking: bookingId,
      guest: booking.guest._id,
      baseAmount,
      taxAmount,
      discountAmount,
      totalAmount
    });

    res.status(201).json({ success: true, data: bill });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc    Handle simulated payment
// @route   PUT /api/bills/:id/pay
// @access  Private
exports.payBill = async (req, res) => {
  try {
    const { status } = req.body; // 'Paid' or 'Unpaid' (failed)
    
    let bill = await Bill.findById(req.params.id);
    if (!bill) {
      return res.status(404).json({ success: false, message: 'Bill not found' });
    }

    bill.paymentStatus = status;
    await bill.save();

    if (status === 'Paid') {
      // Update booking payment status too
      await Booking.findByIdAndUpdate(bill.booking, { paymentStatus: 'Paid' });
    }

    res.status(200).json({ success: true, data: bill });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get bill for booking
// @route   GET /api/bills/booking/:bookingId
// @access  Private
exports.getBillByBooking = async (req, res) => {
  try {
    const bill = await Bill.findOne({ booking: req.params.bookingId }).populate('guest');
    if (!bill) {
      return res.status(404).json({ success: false, message: 'Bill not found for this booking' });
    }
    res.status(200).json({ success: true, data: bill });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

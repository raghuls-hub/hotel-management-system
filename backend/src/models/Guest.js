const mongoose = require('mongoose');

const guestSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add guest name']
  },
  email: {
    type: String,
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please add a valid email']
  },
  phone: {
    type: String,
    required: [true, 'Please add phone number']
  },
  idType: {
    type: String,
    enum: ['Passport', 'National ID', 'Drivers License', 'Other'],
    required: true
  },
  idNumber: {
    type: String,
    required: true
  },
  address: String,
  history: [
    {
      booking: {
        type: mongoose.Schema.ObjectId,
        ref: 'Booking'
      },
      checkIn: Date,
      checkOut: Date
    }
  ],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Guest', guestSchema);

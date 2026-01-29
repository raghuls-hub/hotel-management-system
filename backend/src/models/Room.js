const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  roomNumber: {
    type: String,
    required: [true, 'Please add a room number'],
    unique: true
  },
  type: {
    type: String,
    enum: ['Single', 'Double', 'Suite', 'Deluxe'],
    required: [true, 'Please add a room type']
  },
  price: {
    type: Number,
    required: [true, 'Please add room price']
  },
  status: {
    type: String,
    enum: ['Vacant', 'Occupied', 'Maintenance'],
    default: 'Vacant'
  },
  cleaningStatus: {
    type: String,
    enum: ['Clean', 'Dirty', 'In Progress'],
    default: 'Clean'
  },
  description: String,
  amenities: [String],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Room', roomSchema);

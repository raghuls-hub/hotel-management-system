const express = require('express');
const dotenv = require('dotenv');
const morgan = require('morgan');
const cors = require('cors');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/error');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

// Route files
const auth = require('./routes/authRoutes');
const rooms = require('./routes/roomRoutes');
const guests = require('./routes/guestRoutes');
const bookings = require('./routes/bookingRoutes');
const housekeeping = require('./routes/housekeepingRoutes');
const bills = require('./routes/billRoutes');
const staff = require('./routes/staffRoutes');

const app = express();

// Body parser
app.use(express.json());

// Enable CORS
app.use(cors());

// Dev logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Mount routers
app.use('/api/auth', auth);
app.use('/api/rooms', rooms);
app.use('/api/guests', guests);
app.use('/api/bookings', bookings);
app.use('/api/housekeeping', housekeeping);
app.use('/api/bills', bills);
app.use('/api/staff', staff);

app.use(errorHandler);

// Basic Route
app.get('/', (req, res) => {
  res.send('API is running...');
});

const PORT = process.env.PORT || 5000;

const server = app.listen(
  PORT,
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`)
);

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.log(`Error: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});

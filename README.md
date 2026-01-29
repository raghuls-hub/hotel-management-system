# GrandStay - Hotel Management System

A premium, full-stack HMS built with the MERN stack (MongoDB, Express, React, Node).

## Tech Stack
- **Frontend**: React.js (Vite), Tailwind CSS, Framer Motion, Custom SVG Icons (Zero-dependency)
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose)
- **State Management**: React Context API
- **Verification**: JWT (JSON Web Token)

## Core Features
1. **Interactive Management**: Full CRUD for Rooms, Guests, and Bookings via modern modal interfaces.
2. **Auto-Billing Logic**: Backend calculating stay duration and room rates automatically.
3. **Housekeeping Sync**: Integrated task management that updates room status to "Clean" in real-time.
4. **Reports & Analytics**: High-level business overview with **CSV/JSON export** capabilities.
5. **Simulated Payments**: Modern UPI/QR payment flow implementation.
6. **Double-Booking Protection**: Strict validation logic on the server to prevent overlapping stays.

## Project Structure
```
hotel-management-system/
├── backend/            # Express Server
│   ├── src/
│   │   ├── config/     # DB Connection
│   │   ├── controllers/# API Logic
│   │   ├── models/     # Mongoose Schemas
│   │   ├── routes/     # REST Endpoints
│   │   ├── middleware/ # Auth & Error handling
│   │   └── utils/      # Seed scripts
├── frontend/           # React App (Vite)
│   ├── src/
│   │   ├── components/ # Reusable UI
│   │   ├── context/    # Auth Global State
│   │   ├── pages/      # Feature Pages
│   │   └── services/   # Axios API setup
```

## Getting Started

### 1. Backend Setup
1. `cd backend`
2. `npm install`
3. Edit `.env` with your MongoDB URI and JWT Secret
4. Seed the database: `node src/utils/seedData.js`
5. Start server: `npm start` (or use nodemon)

### 2. Frontend Setup
1. `cd frontend`
2. `npm install`
3. Start dev server: `npm run dev`

## Default Admin Credentials
- **Email**: admin@hotel.com
- **Password**: password123

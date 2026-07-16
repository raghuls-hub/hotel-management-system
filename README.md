# Hotel Management System

## Intro of project

The **Hotel Management System** is a full-stack web application designed to streamline hotel operations through a user-friendly interface.  
It supports end-to-end workflows for managing **users**, **rooms**, and **bookings**, with role-based access and secure authentication.

This project is split into:
- a **backend API** for authentication, room/booking/user management, and data persistence
- a **frontend client** for admins/users to interact with the system in a clean UI

It is built for practical hotel administration scenarios such as:
- maintaining room inventory
- controlling user access
- creating and tracking bookings
- performing administrative operations efficiently

---

## Project Structure

```text
hotel-management-system/
├── backend/
│   ├── src/
│   │   ├── config/          # DB and app configuration
│   │   ├── controllers/     # Request handlers for users, rooms, bookings, auth
│   │   ├── middleware/      # Auth, error handling, validation middleware
│   │   ├── models/          # MongoDB/Mongoose models
│   │   ├── routes/          # API route definitions
│   │   ├── utils/           # Helpers, seed scripts, shared utilities
│   │   └── server.js/app.js # Backend entry point
│   ├── package.json
│   └── .env                 # Environment variables (not committed)
│
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Route pages (dashboard, rooms, bookings, users, auth)
│   │   ├── services/        # API service layer (HTTP calls)
│   │   ├── context/store/   # State management/auth context
│   │   ├── utils/           # Client-side helpers
│   │   └── main.jsx/App.jsx # Frontend entry point
│   ├── package.json
│   └── vite.config.*        # Vite configuration
│
└── README.md
```

> Note: exact filenames can vary slightly, but this reflects the standard layout used by this project’s backend/frontend split.

---

## Complete Tech stack details

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB
- **ODM:** Mongoose
- **Authentication:** JWT (JSON Web Tokens)
- **Security/Utilities (typical):** bcrypt, cors, dotenv, express middleware
- **Seeding:** `src/utils/seedData.js`

### Frontend
- **Library:** React (JavaScript)
- **Build Tool:** Vite
- **Routing:** React Router (if configured)
- **HTTP Client:** Axios/fetch-based service layer
- **State Handling:** React Context/local component state (project dependent)
- **UI:** Custom reusable components for rooms/bookings/users management

### Development Tooling
- **Package manager:** npm
- **Backend dev runner:** nodemon (optional)
- **Version control:** Git + GitHub

---

## Legend for list of core features

- 🔐 **Authentication & Authorization** — Secure login and protected routes.
- 👤 **User Management** — Manage user records and roles.
- 🛏️ **Room Management** — Create/update/delete rooms and room availability details.
- 📅 **Booking Management** — Handle room reservations and booking lifecycle.
- 🧑‍💼 **Admin Controls** — Administrative access for operational management.
- 🌐 **REST API + UI Integration** — Frontend consumes backend APIs for all core operations.

---

## Core features: flow + technical implementation

### 1) 🔐 Authentication & Authorization

**Flow**
1. User submits credentials from login UI.
2. Frontend sends auth request to backend.
3. Backend validates credentials against stored user data.
4. Backend returns JWT token on success.
5. Frontend stores token and attaches it to protected API calls.
6. Protected routes verify token and permit/deny access.

**Technical things used**
- Express auth routes/controllers
- Mongoose user model
- Password hashing (bcrypt)
- JWT signing and verification
- Auth middleware for route protection
- Frontend auth state handling and route guards

---

### 2) 👤 User Management

**Flow**
1. Admin navigates to user management UI.
2. Frontend fetches user list from API.
3. Admin performs create/update/delete operations.
4. Backend validates request + role permissions.
5. DB is updated and latest user state is returned.

**Technical things used**
- REST endpoints for users (`GET/POST/PUT/DELETE`)
- Role-based authorization middleware
- Mongoose schema/model for users
- Form handling and validation in frontend
- Table/list rendering in React components

---

### 3) 🛏️ Room Management

**Flow**
1. Admin opens rooms module.
2. Existing rooms are loaded from backend.
3. Admin adds/edits room details (type, status, price, etc.).
4. Backend persists changes in MongoDB.
5. Updated room inventory is reflected in UI.

**Technical things used**
- Room controller + routes
- Room Mongoose model
- CRUD APIs for room inventory
- Client-side forms + reusable room UI components
- Optional status filtering/searching in frontend

---

### 4) 📅 Booking Management

**Flow**
1. User/admin selects room and booking details.
2. Frontend sends booking request.
3. Backend validates business rules (room availability, dates, user context).
4. Booking record is created/updated.
5. Booking list/history is shown with statuses.

**Technical things used**
- Booking model/schema and relation references
- Booking routes/controllers
- Date and availability validation logic
- API-driven booking dashboard/list UI
- Status updates/cancellations through secure endpoints

---

### 5) 🧑‍💼 Admin Controls

**Flow**
1. Admin logs in with privileged account.
2. Accesses centralized dashboard.
3. Manages users, rooms, and bookings from one interface.
4. Backend ensures admin-only actions are authorized.
5. Operational actions are persisted and reflected live.

**Technical things used**
- Admin role checks in middleware
- Protected frontend routes/views
- Aggregated API usage across modules
- Seeded default admin account for bootstrap

---

### 6) 🌐 REST API + UI Integration

**Flow**
1. Frontend service layer sends HTTP requests to backend endpoints.
2. Backend responds with JSON payloads.
3. Frontend updates local/global state and re-renders components.
4. Errors are surfaced to users and handled gracefully.

**Technical things used**
- Express REST API design
- JSON request/response conventions
- Axios/fetch wrappers in frontend services
- Error handling middleware + UI feedback patterns

---

## Getting Started

### Prerequisites
- Node.js (LTS recommended)
- npm
- MongoDB instance (local or cloud)

---

### 1. Backend Setup

```bash
cd backend
npm install
```

Edit `.env` with your MongoDB URI and JWT Secret.

Example:
```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
PORT=5000
```

Seed the database:
```bash
node src/utils/seedData.js
```

Start server:
```bash
npm start
# or use nodemon
```

---

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The app should now be available on the local Vite dev server URL.

---

## Default Admin Credentials

- **Email:** `admin@hotel.com`
- **Password:** `password123`

> Change these credentials immediately in production environments.

---

## Recommended Environment Variables

### Backend (`backend/.env`)
```env
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
PORT=5000
NODE_ENV=development
```

### Frontend (`frontend/.env` if used)
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## API & Module Summary (high-level)

- **Auth Module:** login, token issuance, route protection
- **User Module:** user CRUD + role control
- **Room Module:** room inventory CRUD
- **Booking Module:** booking creation/management lifecycle
- **Admin Module:** privileged operations across all modules

---

## Notes for Production Readiness

- Use secure JWT secret and rotate periodically.
- Enforce strong password policy.
- Enable HTTPS and secure headers.
- Add logging/monitoring and centralized error reporting.
- Validate all user input on both frontend and backend.
- Add tests (unit/integration/e2e) for critical booking flows.

---

## License

Add your preferred license details here (e.g., MIT).

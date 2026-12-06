# EventHub – Event Management System

A starter full-stack project using HTML, CSS, JavaScript, Node.js, Express.js and MongoDB.

## Requirements
- Node.js 18+
- MongoDB local installation or MongoDB Atlas connection string

## 1. Configure backend
```bash
cd backend
npm install
```
Copy `.env.example` to `.env` and update `MONGO_URI` and `JWT_SECRET`.

Create the first admin by registering a user normally, then change that user's `role` to `admin` in MongoDB Compass. (Never expose admin registration publicly.)

## 2. Run backend
```bash
npm run dev
```
Backend runs at http://localhost:5000

## 3. Run frontend
Open `frontend/index.html` with VS Code Live Server (recommended), or serve the `frontend` folder with any static web server.

## Included
- User registration and login (JWT)
- Browse and search events
- Event details
- Event booking with seat-capacity check
- View and cancel own bookings
- Admin event creation, editing and deletion
- Admin participant list

## Notes
This is a learning starter. Before production deployment, add rate limiting, email verification, password reset, stronger validation, logging, HTTPS, and security review.

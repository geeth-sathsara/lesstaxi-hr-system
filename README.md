# LessTaxi Mini HR & Attendance Management System

A full-stack web application built for the LessTaxi Software Engineer Trainee Technical Assignment. It allows administrators to manage employee accounts and review monthly attendance reports, while employees can securely check in and check out.

## Live Demo
- **Frontend (Netlify):** https://lesstaxi-hr-system.netlify.app/
- **Backend API (Render):** https://lesstaxi-hr-backend.onrender.com/api

> **Note:** The backend is hosted on Render's free tier, so the first request after a period of inactivity may take ~50 seconds to wake up.

## Tech Stack
- **Frontend:** React (Vite), Tailwind CSS, Axios, React Router, Lucide Icons
- **Backend:** Node.js, Express.js, JWT, bcryptjs
- **Database:** MongoDB Atlas (Mongoose)
- **Deployment:** Vercel (Frontend) + Render (Backend)

## Key Features
- **Authentication & Security:** JWT-based login, bcrypt password hashing, role-based access control (`admin` / `employee`), and forced password change on first login.
- **Admin Dashboard:**
  - Add, view, edit, and deactivate employees with search by name.
  - Generate monthly attendance reports showing daily sessions, daily totals, and monthly total working hours.
- **Employee Dashboard:**
  - Server-timestamped check-in and check-out supporting multiple sessions per day.
  - Server-side validation preventing duplicate check-ins or check-outs without an active session.
  - Today's activity and full attendance history.

## Environment Variables

### Backend (`backend/.env`)
```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret_key
```

### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:5000/api
```

## Local Setup & Run Instructions

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd lesstaxi-hr-system
```

### 2. Backend Setup
```bash
cd backend
npm install
npm run dev
```
The backend runs on `http://localhost:5000`. A default Admin account is automatically seeded on first run:
- **Email:** `admin@lesstaxi.com`
- **Password:** `Admin@123`

### 3. Frontend Setup
Open a new terminal:
```bash
cd frontend
npm install
npm run dev
```
The frontend runs on `http://localhost:5173`.
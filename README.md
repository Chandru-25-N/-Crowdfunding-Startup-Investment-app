# Exercise 9 – Login & User Registration (Crowdfunding & Startup Investment App)

This project implements secure **user registration and login** with **Node.js + Express + MongoDB**, using **bcrypt** for password hashing and **JWT** for authentication. A simple frontend (static HTML + JS) demonstrates registration, login, logout, a protected `/me` route, and protected project actions.

## Features
- Register (Full Name, Email, Username, Password/Confirm)
- Login (Username or Email + Password)
- Passwords hashed with **bcrypt**
- **JWT**-based auth (stored in localStorage in the demo)
- Duplicate email/username validation
- Users collection with indexes on email and username
- Simple Projects API (create/list/invest/delete) protected by auth

## Quick Start
1. Copy `.env.example` to `.env` and set your values (especially `JWT_SECRET`).
2. Install deps:
   ```bash
   npm install
   ```
3. Start dev server:
   ```bash
   npm run dev
   ```
4. Open the app at **http://localhost:5000/**

### PowerShell note (Windows)
If you get execution policy errors with `npm`, run PowerShell as Admin and use:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

## API (summary)
- `POST /api/auth/register` – register new user
- `POST /api/auth/login` – login with username/email + password
- `GET  /api/auth/me` – get current user (requires `Authorization: Bearer <token>`)
- `GET  /api/projects` – list projects (public)
- `POST /api/projects` – create project (auth required)
- `POST /api/projects/:id/invest` – invest in project (auth required)
- `DELETE /api/projects/:id` – delete (auth required)

## Files
- `server.js` – Express app + routes wiring
- `models/User.js` – Mongoose User schema with indexes
- `models/Project.js` – Mongoose Project schema
- `routes/auth.js` – Auth routes
- `routes/projects.js` – Project routes
- `middleware/auth.js` – JWT verification
- `public/` – Frontend (registration + login + dashboard)

---

> For production, use HTTPS, HttpOnly cookies for JWTs (instead of localStorage),
> proper CORS, and rate limiting.

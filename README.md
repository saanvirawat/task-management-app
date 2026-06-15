# Task Management Application

A premium full-stack task management SaaS application with authentication, role-based access control, task CRUD, Socket.io real-time updates, analytics, Kanban, notifications, activity history, profile management, and dark/light mode.

## Stack

- Frontend: React, TypeScript, Tailwind CSS, Framer Motion, React Query, React Router, Zustand, Recharts, Socket.io Client
- Backend: Node.js, Express, TypeScript, MongoDB, Mongoose, JWT, bcrypt, Socket.io, Cloudinary-ready uploads

## Quick Start

1. Copy `.env.example` to `backend/.env` and fill values.
2. Install dependencies:

```bash
npm run install:all
```

3. Start MongoDB locally or set `MONGODB_URI`.
4. Run the app:

```bash
npm run dev
```

Frontend: `http://localhost:5173`

Backend: `http://localhost:5000`

## Demo Users

Register from the UI, then update a user's role in MongoDB to `admin` if you want admin access.

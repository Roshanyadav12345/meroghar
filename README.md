# मेरो घर — Mero Ghar 🏠
### House Rental Platform — Nepal

A full-stack house rental management system built with React + Node.js.

---

## Features
- 🛡️ Role-based auth: Super Admin / Admin / User (Tenant)
- 🏠 Property listing, search & management
- 🗺️ Interactive map (Leaflet.js) with property pins
- 💳 Payment gateway: eSewa, Khalti, Bank Transfer
- 🤝 Help Agent assignment & contact system
- 📅 Booking & lease management
- 📊 Analytics & revenue dashboard
- 📋 Report generation (PDF)
- 🔔 Real-time notifications (Socket.io)

---

## Tech Stack

| Layer     | Tech                          |
|-----------|-------------------------------|
| Frontend  | React 18, React Router v6, Axios, Leaflet.js, Chart.js |
| Backend   | Node.js, Express.js           |
| Database  | PostgreSQL + Sequelize ORM    |
| Auth      | JWT + bcrypt                  |
| Payments  | eSewa API, Khalti API         |
| Real-time | Socket.io                     |
| Storage   | Multer + Cloudinary           |

---

## Quick Start

### 1. Clone & Install
```bash
git clone https://github.com/yourname/meroghar.git
cd meroghar

# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

### 2. Environment Setup
```bash
# backend/.env
cp backend/.env.example backend/.env
# Fill in your values

# frontend/.env
cp frontend/.env.example frontend/.env
```

### 3. Database Setup
```bash
cd backend
npm run db:create
npm run db:migrate
npm run db:seed
```

### 4. Run Development
```bash
# Terminal 1 — Backend
cd backend && npm run dev

# Terminal 2 — Frontend
cd frontend && npm run dev
```

Backend runs on: http://localhost:5000  
Frontend runs on: http://localhost:3000

---

## Default Login Credentials (after seeding)

| Role        | Email                       | Password    |
|-------------|-----------------------------|-------------|
| Super Admin | superadmin@meroghar.np      | Admin@1234  |
| Admin       | admin@meroghar.np           | Admin@1234  |
| User/Tenant | user@meroghar.np            | User@1234   |

---

## Project Structure
```
meroghar/
├── frontend/          # React app
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── context/
│       ├── hooks/
│       ├── services/
│       └── utils/
└── backend/           # Express API
    └── src/
        ├── controllers/
        ├── routes/
        ├── middleware/
        ├── models/
        ├── config/
        └── utils/
```

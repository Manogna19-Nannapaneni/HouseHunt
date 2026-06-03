# HouseHunt 🏠

A Property Rental and Sale Platform built with React, Node.js, Express, and MongoDB.

---

## Project Structure

```
househunt/
├── backend/
│   ├── config/          → DB & Cloudinary config
│   ├── controllers/     → Business logic
│   ├── middlewares/     → JWT auth guards
│   ├── routes/          → API endpoints
│   ├── schemas/         → Mongoose models
│   └── server.js        → Entry point
│
└── frontend/
    └── src/
        ├── context/     → AuthContext (global state)
        ├── components/  → Shared components (ProtectedRoute, Navbar, etc.)
        ├── modules/
        │   ├── common/  → Public pages (Home, Login, Register, Properties)
        │   ├── user/    → User dashboard, bookings, property management
        │   └── admin/   → Admin dashboard, user/property/booking management
        └── utils/       → Axios API instance
```

---

## Setup

### Backend

```bash
cd backend
npm install
cp .env.example .env    # Fill in your values
npm run dev
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env    # Set REACT_APP_API_URL
npm start
```

---

## Environment Variables

### Backend `.env`
| Variable | Description |
|---|---|
| `MONGO_DB` | MongoDB Atlas connection string |
| `JWT_SECRET` | Secret key for JWT signing |
| `CLOUDINARY_NAME` | Your Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |

### Frontend `.env`
| Variable | Description |
|---|---|
| `REACT_APP_API_URL` | Backend API base URL |

---

## API Routes

| Method | Route | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/users/profile` | User |
| PUT | `/api/users/profile` | User |
| POST | `/api/users/request-access` | User |
| GET | `/api/properties` | Public |
| GET | `/api/properties/:id` | Public |
| POST | `/api/properties` | propertyAccess=true |
| PUT | `/api/properties/:id` | Owner |
| DELETE | `/api/properties/:id` | Owner / Admin |
| POST | `/api/bookings` | User |
| GET | `/api/bookings/my-bookings` | User |
| GET | `/api/admin/users` | Admin |
| PUT | `/api/admin/users/:id/approve` | Admin |
| PUT | `/api/admin/users/:id/reject` | Admin |
| GET | `/api/admin/properties` | Admin |
| GET | `/api/admin/bookings` | Admin |

---

## Git Workflow

```bash
git checkout -b dev
# develop feature
git add .
git commit -m "feat: description"
git push origin dev
# Create merge request → merge into main
```

---

## Deployment

| Service | Platform |
|---|---|
| Frontend | Vercel / Netlify |
| Backend | Render / Railway |
| Database | MongoDB Atlas |
| Images | Cloudinary |

# InternTrack — Smart Job & Internship Tracker

A production-style **MERN stack** (MongoDB, Express.js, React.js, Node.js) web application that helps students organize and track their internship and job applications from first submission to final offer.

---

## Problem Statement

Students applying to dozens of internships and graduate roles often lose track of:
- Which companies they applied to and when
- Who has responded or shortlisted them
- Upcoming interview dates, times, and preparation notes
- Application deadlines
- Which applications resulted in offers or rejections

**InternTrack** centralizes all of this into a clean, responsive SaaS dashboard with real-time analytics powered by MongoDB.

---

## Key Features

| Module | Features |
| --- | --- |
| **Authentication** | Register, login, logout, JWT Bearer auth, bcryptjs password hashing, session expiry handling |
| **Dashboard Analytics** | Total applications, response rate, shortlisted count, upcoming interviews, offers, status bar chart, 6-month trend area chart, upcoming deadlines, recent applications |
| **Applications CRUD** | Add, view, edit, and delete job/internship applications with confirmation dialogs |
| **Status Tracking** | `Applied`, `Shortlisted`, `Interview`, `Selected`, `Rejected` with quick status switcher & automatic `statusHistory` timeline |
| **Search, Filter & Sort** | Debounced search by company/role/location, filter by status, type & priority, sort by applied date, company, interview date, deadline (nulls last), or last updated |
| **UI & Design** | Frosted Pearl & Sapphire-Teal glassmorphism design system, custom 3D glassmorphism auth hero artwork, responsive sidebar & mobile drawer, bottom-right toast notifications |
| **Pagination** | Server-side pagination with metadata (`total`, `page`, `totalPages`, `hasNextPage`, `hasPrevPage`) |
| **Interview Tracking** | Interview date, time, and preparation notes linked to each application |
| **Profile & Security** | Edit personal/academic details (university, major, graduation year, portfolio/LinkedIn/GitHub URLs) and change password |
| **Validation & Errors** | Frontend validation (`react-hook-form` + `zod`), backend validation (`express-validator`), centralized Express error middleware, Helmet security headers, CORS allowlist, and API rate limiting |

---

## Technology Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS v4, React Router DOM v7, Axios, Recharts, React Hook Form, Zod, Lucide React, React Hot Toast
- **Backend:** Node.js, Express.js 4, MongoDB, Mongoose 8, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `helmet`, `cors`, `express-rate-limit`
- **Testing:** Jest, Supertest

---

## System Architecture

```mermaid
flowchart LR
    U[Student Browser] --> FE[React + Vite + Tailwind CSS\nlocalhost:5173]
    FE -->|Axios + JWT Bearer| API[Express.js REST API\nlocalhost:5000/api]
    API --> MW[Helmet / CORS / Rate Limit / Auth / Validation]
    MW --> CTRL[MVC Controllers]
    CTRL --> DB[(MongoDB via Mongoose)]
```

---

## Project Folder Structure

```text
.
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   │   └── auth-hero.jpg
│   │   ├── components/
│   │   │   ├── ApplicationForm.jsx
│   │   │   ├── ConfirmDialog.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── Spinner.jsx
│   │   │   ├── StatCard.jsx
│   │   │   └── StatusBadge.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── hooks/
│   │   │   └── useDebounce.js
│   │   ├── layouts/
│   │   │   └── AppLayout.jsx
│   │   ├── pages/
│   │   │   ├── ApplicationDetailsPage.jsx
│   │   │   ├── ApplicationFormPage.jsx
│   │   │   ├── ApplicationsPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── NotFoundPage.jsx
│   │   │   ├── ProfilePage.jsx
│   │   │   └── RegisterPage.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── applicationService.js
│   │   │   └── authService.js
│   │   ├── utils/
│   │   │   └── constants.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── config/
│   │   ├── db.js
│   │   └── env.js
│   ├── controllers/
│   │   ├── applicationController.js
│   │   └── authController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   ├── validateMiddleware.js
│   │   └── validators.js
│   ├── models/
│   │   ├── Application.js
│   │   └── User.js
│   ├── routes/
│   │   ├── applicationRoutes.js
│   │   └── authRoutes.js
│   ├── tests/
│   │   ├── applications.test.js
│   │   └── auth.test.js
│   ├── utils/
│   │   ├── ApiError.js
│   │   ├── asyncHandler.js
│   │   └── generateToken.js
│   ├── .env.example
│   ├── app.js
│   ├── package.json
│   └── server.js
│
├── .gitignore
└── README.md
```

---

## MongoDB Setup & Environment Variables

### 1. Create `backend/.env`

Copy `backend/.env.example` to `backend/.env` and replace placeholder values with your real credentials:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_atlas_or_local_uri
JWT_SECRET=your_long_random_secret_at_least_32_characters
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

> **Security Note:** Never commit `backend/.env` to Git. It is already excluded in `.gitignore`. Startup validation in `backend/config/env.js` verifies required environment variables before connecting to MongoDB.
>
> **Windows DNS Note:** On Windows environments where Node.js defaults its SRV DNS resolver to loopback (`127.0.0.1`), `backend/config/db.js` automatically falls back to `8.8.8.8` / `1.1.1.1` for `mongodb+srv://` URIs.

### 2. Optional `frontend/.env`

In local development, Vite proxies `/api` to `http://localhost:5000` automatically. For production deployment, create `frontend/.env` with:

```env
VITE_API_URL=https://your-backend-api-domain/api
```

---

## Installation & Running Locally

### Prerequisites
- Node.js 20+ (verified on v24.14.1)
- npm 10+ (verified on v11.11.0)
- MongoDB Atlas connection string or local MongoDB server

### Install Dependencies

```powershell
# Backend
cd backend
npm install

# Frontend (from project root)
cd ../frontend
npm install
```

### Start Both Servers

**Terminal 1 — Backend (`http://localhost:5000`):**
```powershell
cd backend
npm run dev
```

**Terminal 2 — Frontend (`http://localhost:5173`):**
```powershell
cd frontend
npm run dev
```

---

## REST API Documentation

Base URL: `http://localhost:5000/api`

### Health
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | API & database connection status |

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Register a new user and return JWT |
| `POST` | `/auth/login` | Public | Authenticate user and return JWT |
| `POST` | `/auth/logout` | Private | Confirm logout |
| `GET` | `/auth/me` | Private | Get authenticated user profile |
| `PUT` | `/auth/profile` | Private | Update allowed profile fields |
| `PUT` | `/auth/password` | Private | Change account password |

### Applications (`/api/applications`) — All Protected
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/applications/stats/dashboard` | Aggregated KPI summary, status breakdown, 6-month trend, upcoming interviews & deadlines, recent applications |
| `GET` | `/applications` | Paginated list supporting `?search=`, `?status=`, `?type=`, `?priority=`, `?sort=`, `?page=`, `?limit=` |
| `POST` | `/applications` | Create a new application (initializes `statusHistory`) |
| `GET` | `/applications/:id` | Get a single application owned by the authenticated user |
| `PUT` | `/applications/:id` | Update application (auto-appends `statusHistory` on status change) |
| `DELETE` | `/applications/:id` | Delete an application owned by the authenticated user |

---

## Testing & Verification

### Run Backend Test Suite
```powershell
cd backend
npm test
```

**Executed Test Results (verified locally):**
- `tests/auth.test.js` — Health check, 404 handler, env validation (missing vars & production secret length), CORS 403 rejection, malformed JSON (400), `errorMiddleware` mapping, `User` bcrypt hashing / `comparePassword` / `toJSON`, unsafe URL rejection, registration validation, email dot/`+tag` preservation, duplicate email (409), login success/failure, missing/invalid/expired JWT & deleted user (401), `/api/auth/me`, logout, profile update, and password change validation.
- `tests/applications.test.js` — Unauthorized guard (401), validation (400), create with `statusHistory`, search/filter/pagination metadata, sort allowlist & non-string search guards (400), `deadline`/`interview` nulls-last aggregation sorting, `appliedDate` preservation & `deadlineDate` clearing, invalid ObjectId (400), 404 handling (get & delete), `Application` schema validation, and dashboard analytics aggregation with accurate uncapped `upcomingInterviewsCount`.
- **Result:** `2 passed, 2 total` test suites · `38 passed, 38 total` tests (`94.41%` statements, `95.02%` lines).

> **Live End-to-End Verification (MongoDB Atlas + Browser):**
> - Verified live API round-trip against MongoDB Atlas (`health`, `register`, `login`, `/me`, `create`, `search/filter/deadline sort`, `statusHistory` update, `dashboard stats`, `delete`, cleanup) — **10/10 passed**.
> - Verified live interactive browser flows across desktop (`1440×900`), tablet (`900×800`), and mobile (`390×844`): registration & validation, application CRUD & edit persistence, quick status timeline, live Recharts charts (`upcomingInterviewsCount` excluding `Rejected` apps), search/sidebar reset, filters & nulls-last sorting, profile & password change inline errors, delete confirmation modal, 404, logout, and deep-link login redirect — **0 console errors, 0 unexpected failed network requests**.
> - Bugs caught & fixed during live audit: sidebar search-reset race condition, `PublicRoute` dropping query strings on login redirect, top-right toast overlap (moved to `bottom-right`), and tablet/mobile filter bar wrapping & placeholder truncation.

### Run Frontend Production Build
```powershell
cd frontend
npm run build
```

**Build Result (verified locally):** Succeeded with **0 warnings** (chunk-split output via Vite `manualChunks`: `react-vendor`, `charts`, `icons`).

---

## Screenshots

Real screenshots captured from the live running InternTrack application connected to MongoDB Atlas (temporary audit account data was deleted afterward):

### Login (Glassmorphism Auth & Custom Hero Artwork)
![InternTrack Login Page](docs/screenshots/login.png)

### Dashboard Analytics (Live KPIs, Charts & Upcoming Reminders)
![InternTrack Dashboard Page](docs/screenshots/dashboard.png)

### Applications Table (Search, Filters, Priority & Pagination)
![InternTrack Applications Page](docs/screenshots/applications.png)

### Application Details & Status Timeline
![InternTrack Application Details Page](docs/screenshots/details.png)

### Profile Settings
![InternTrack Profile Page](docs/screenshots/profile.png)

### Mobile Responsive View (`390×844`)
![InternTrack Mobile Applications View](docs/screenshots/mobile-applications.png)

*(Note: `details.png` was captured prior to moving toast notifications from top-right to bottom-right.)*

---

## Documented CodeZero Development Activities

> Replace each placeholder below with **actual** CodeZero sessions you run and verify, along with screenshots as evidence.

| # | Activity | Task | AI Assistance | Independent Verification | Outcome |
| --- | --- | --- | --- | --- | --- |
| 1 | Architecture | *Add task performed* | *Describe CodeZero output* | *Describe how you verified it* | *Record actual result* |
| 2 | Backend API | *Add task performed* | *Describe CodeZero output* | *Describe how you verified it* | *Record actual result* |
| 3 | Frontend UI | *Add task performed* | *Describe CodeZero output* | *Describe how you verified it* | *Record actual result* |
| 4 | Integration | *Add task performed* | *Describe CodeZero output* | *Describe how you verified it* | *Record actual result* |
| 5 | Testing & QA | *Add task performed* | *Describe CodeZero output* | *Describe how you verified it* | *Record actual result* |

---

## Known Limitations

- **Token Storage:** JWT is stored in `localStorage` for simplicity in SPA development; switching to `HttpOnly; Secure; SameSite` cookies is recommended for hardened production deployments.
- **Automated Test Layer:** Backend Jest/Supertest tests mock Mongoose model calls so they run offline/in CI; live MongoDB Atlas end-to-end flows were verified manually via smoke script and browser audit.
- **Email/Calendar Reminders:** Upcoming interviews and deadlines appear on the dashboard; automated email/calendar notifications are not yet implemented.
- **Recharts Version:** Uses Recharts v2 (`^2.15.1`), which works cleanly with the current charts; upgrading to v3 can be done as a future maintenance task.
- **Unused Hook:** `frontend/src/hooks/useDebounce.js` is retained as a reusable hook, though `ApplicationsPage.jsx` now manages its own debounced timer ref to avoid a URL-sync race condition.

---

## Security Considerations

- Passwords hashed with `bcryptjs` (salt rounds: 12) and excluded from queries (`select: false`) and JSON responses.
- Ownership enforced on every application query (`{ _id, user: req.user._id }`).
- Regex input escaped in search queries to prevent ReDoS/regex injection.
- `helmet`, explicit `cors` allowlist, JSON body size limits (`1mb`), and rate limiting on `/api` and auth endpoints.
- Environment secrets validated at startup and excluded from Git via `.gitignore`.

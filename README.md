# Doctor Tracker

Doctor Tracker is a care coordination portal where doctors publish appointment times, patients book and manage visits, and administrators manage accounts, care-team assignments, and appointment approvals. Role-aware dashboards keep doctor and patient workspaces separate, while the admin workspace provides paginated directories and database-backed analytics.

## Features

- Email/password and Google authentication with Patient, Doctor, and Admin roles.
- Doctor directory and profile management, including specialization, hospital, and phone.
- Patient directory with condition details, doctor assignments, search, filters, and pagination.
- Appointment publishing and booking, approval states, booking codes, and patient booking history.
- Admin analytics for account growth, appointments, and patients per doctor.

## Setup guide

### Requirements

- Node.js 20.9 or newer.
- MongoDB, local or hosted.
- Google OAuth credentials if Google sign-in is enabled.

### Configure the backend

1. Clone `https://github.com/mdmahadih673/doctor-tracker-server.git` and enter `doctor-tracker-backend`.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env` and set `MONGODB_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `FRONTEND_URL`, and `PORT`.
4. Use the same MongoDB database and Better Auth secret in both applications. Add the administrator email to `ADMIN_EMAILS` in both `.env` files.
5. Start the API with `npm start`.

### Configure the frontend

1. Clone `https://github.com/mdmahadih673/doctor-tracker-client.git` and enter `doctor-tracker-frontend`.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env` and configure MongoDB, Better Auth, Google OAuth, `BACKEND_API_URL`, and the same `ADMIN_EMAILS` value.
4. In Google Cloud OAuth settings, add `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI.
5. Start Next.js with `npm run dev`, then open [http://localhost:3000](http://localhost:3000).

For deployment, set `BACKEND_API_URL` to the backend origin (for example, `https://doctor-tracker-server-plum-ten.vercel.app`) in the frontend hosting environment. Set `BETTER_AUTH_URL` to the public frontend origin, and use the same `BETTER_AUTH_SECRET`, MongoDB database, and `ADMIN_EMAILS` in both services. The frontend forwards API requests through `/api/backend/*`, preserving the browser session cookie while calling the separate backend host.

Never commit `.env` files. Use the example files as templates and keep production secrets in the deployment environment.

## System architecture

```text
Browser
  └─ Next.js App Router (pages, role-aware dashboards, Better Auth)
       ├─ MongoDB: Better Auth users, sessions, accounts
       └─ Same-origin /api/backend route (forwards the session cookie)
            └─ Express API (session and role checks, validation, aggregation)
                 └─ MongoDB: appointments, doctorPatients, user data
```

The frontend owns the user experience and sign-in flow. A same-origin Next.js route forwards API calls and the session cookie to Express, which validates the Better Auth session before protected operations. Doctor appointment slots move from pending review to approved availability; only approved slots appear in the patient booking feed. Booking requests then move through pending, approved, or rejected states. The `doctorPatients` collection stores explicit doctor assignments, while booked visits also contribute to care-team views.

## Code organization

```text
src/
├─ app/                 Next.js routes and route-level loading/404 UI
├─ features/
│  ├─ auth/              Sign-in UI, Better Auth setup, roles, session helpers
│  ├─ admin/             Admin dashboard, management sections, admin API calls
│  ├─ doctor/            Doctor dashboard and doctor appointment API calls
│  ├─ patient/           Patient dashboard, bookings, patient API calls
│  └─ appointments/      Appointment discovery/booking UI, API, preview hook
├─ shared/components/    Navbar and components used across features
├─ components/ui/        Shared shadcn UI primitives
├─ hooks/                Generic React hooks
└─ lib/                  Cross-feature utilities
```

Each feature keeps its screens and API requests together. Next.js route files stay in `src/app`, while shared UI primitives remain in `src/components/ui`.

## Technical decisions

1. **Shared Better Auth session across two services.** The Next.js app creates sessions and the standalone Express API validates them using the shared MongoDB database and `BETTER_AUTH_SECRET`. This keeps the API independently deployable without creating a second account system.
2. **Separate appointment and care-team state.** Appointment records represent a specific doctor time and its booking lifecycle. `doctorPatients` represents an ongoing doctor-patient assignment, so removing a patient from a care-team list does not delete their account or appointment history.

## Visual evidence

Desktop and mobile UI screenshots:

![Doctor Tracker desktop homepage](docs/screenshots/desktop.png)

![Doctor Tracker mobile homepage](docs/screenshots/mobile.png)

## Scripts

- `npm run dev` — start the Next.js development server.
- `npm run build` — create a production build.
- `npm run lint` — run ESLint.

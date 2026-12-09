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

### Authentication and Google OAuth

Better Auth runs in the Next.js frontend at `/api/auth/*`. The Express backend does not create a separate login session: it validates the Better Auth session cookie forwarded by the frontend's same-origin `/api/backend/*` route.

For local development, set `BETTER_AUTH_URL` to the exact frontend origin, with no path:

```env
BETTER_AUTH_URL=http://localhost:3000
```

The frontend and backend must use the same `BETTER_AUTH_SECRET` and the same MongoDB database. If the secret or database differs, the frontend may appear signed in while protected backend requests return an unauthenticated response. If a local request reports `Invalid origin`, use the configured origin (`http://localhost:3000`) or add the new local origin to `trustedOrigins` in `src/features/auth/lib/auth.ts` before using another hostname or port.

In Google Cloud Console, configure the OAuth client with these origins and callback URLs:

| Environment | Authorized JavaScript origin | Authorized redirect URI |
| --- | --- | --- |
| Local | `http://localhost:3000` | `http://localhost:3000/api/auth/callback/google` |
| Production | `https://doctor-tracker-client-eight.vercel.app` | `https://doctor-tracker-client-eight.vercel.app/api/auth/callback/google` |

An origin contains only scheme, hostname, and optional port. A redirect URI includes the full `/api/auth/callback/google` path. If the production frontend domain changes, update both the Google OAuth client and `BETTER_AUTH_URL`/trusted origins, then redeploy the frontend.

### Local one-click test accounts

The Patient, Doctor, and Admin quick-login buttons are available only in development on `localhost` or `127.0.0.1`. Each button reads its matching email and password from `.env.local`:

| Login button | Email variable | Password variable |
| --- | --- | --- |
| Patient login | `TEST_PATIENT_EMAIL` | `TEST_PATIENT_PASSWORD` |
| Doctor login | `TEST_DOCTOR_EMAIL` | `TEST_DOCTOR_PASSWORD` |
| Admin login | `TEST_ADMIN_EMAIL` | `TEST_ADMIN_PASSWORD` |

Add the real credentials for your existing test users to the frontend `.env.local` file. Use this format (the values below are examples, not working accounts):

```env
TEST_PATIENT_EMAIL=patient@example.test
TEST_PATIENT_PASSWORD=your-patient-test-password
TEST_DOCTOR_EMAIL=doctor@example.test
TEST_DOCTOR_PASSWORD=your-doctor-test-password
TEST_ADMIN_EMAIL=admin@example.test
TEST_ADMIN_PASSWORD=your-admin-test-password
```

Create the three accounts first in the configured MongoDB database and make sure each account has its matching role. The quick-login buttons sign in to those existing accounts; they do not create accounts or change roles. After changing `.env.local`, restart the dev server with `npm run dev`. Open `http://localhost:3000/login` and click **Patient login**, **Doctor login**, or **Admin login**; you do not need to type the credentials into the form. For a normal manual login, enter the email and password from that role's matching variable pair.

Never put real test-account emails/passwords in `README.md`, source code, or `.env.example`, and never commit them. `.env.local` is ignored by Git. The `/api/test-login` endpoint is disabled outside local development, and the quick-login buttons are omitted from production builds. Production users should use the normal email/password or Google sign-in flow.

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

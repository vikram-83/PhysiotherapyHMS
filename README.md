# PhysiotherapyHMS

A multi-tenant Hospital Management System (SaaS) built on the MERN stack. One platform serves many hospitals, and each hospital's data is isolated at the database layer.

**Live demo:** [hms-project-hhtz.vercel.app](https://hms-project-hhtz.vercel.app)

## Tech stack

**Frontend** ![React](https://img.shields.io/badge/React-19.2.8-61DAFB?logo=react&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-8.2.2-646CFF?logo=vite&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4.17-06B6D4?logo=tailwindcss&logoColor=white) ![TanStack Query](https://img.shields.io/badge/TanStack_Query-5.102.8-FF4154) ![Zustand](https://img.shields.io/badge/Zustand-5.0.15-2D3748) ![React Router](https://img.shields.io/badge/React_Router-7.18.3-CA4245?logo=reactrouter&logoColor=white) ![React Hook Form](https://img.shields.io/badge/React_Hook_Form-7.87.0-EC5990) ![Zod](https://img.shields.io/badge/Zod-3.25.76-3E67B1) ![Recharts](https://img.shields.io/badge/Recharts-3.10.1-22B5BF) ![Axios](https://img.shields.io/badge/Axios-1.20.0-5A29E4?logo=axios&logoColor=white)

**Backend** ![Express](https://img.shields.io/badge/Express-4.21.1-000000?logo=express&logoColor=white) ![Mongoose](https://img.shields.io/badge/Mongoose-8.8.3-880000?logo=mongodb&logoColor=white) ![JSON Web Token](https://img.shields.io/badge/JSON_Web_Token-9.0.2-000000) ![bcryptjs](https://img.shields.io/badge/bcryptjs-2.4.3-003B57) ![Helmet](https://img.shields.io/badge/Helmet-8.3.0-4B5563) ![Cloudinary](https://img.shields.io/badge/Cloudinary-2.11.0-3448C5?logo=cloudinary&logoColor=white) ![Multer](https://img.shields.io/badge/Multer-2.0.1-FF6B4A) ![Nodemailer](https://img.shields.io/badge/Nodemailer-6.9.16-22B573) ![node-cron](https://img.shields.io/badge/node--cron-3.0.3-1A1A1A) ![PDFKit](https://img.shields.io/badge/PDFKit-0.20.2-C8102E)

**Database and hosting** ![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white) ![MongoDB Atlas](https://img.shields.io/badge/MongoDB_Atlas-47A248?logo=mongodb&logoColor=white) ![Vercel](https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white)

## Overview

PhysiotherapyHMS runs a hospital's daily work in one system: OPD registration and appointments, the live waiting queue, consultations, IPD admissions, lab, pharmacy, billing and reports. The platform owner onboards each hospital as its own tenant, and a hospital's users can never see another hospital's data.

The repository holds two deployable projects, `hms-backend` (Express API) and `hms-frontend` (React app). Each one installs and runs on its own.

## Features

**Platform**
- Multi-tenant isolation enforced in the data layer, not in the UI
- 9 roles (Platform Super Admin, Hospital Admin, Doctor, Receptionist, Nurse, Lab Technician, Pharmacist, Accountant, Patient), each with its own workspace
- Super admin console for hospitals, subscriptions and demo requests, behind a public landing page

**OPD and queue**
- Patient registration with auto-generated MRNs, searchable doctor schedules, and appointment booking/cancellation. Demo physiotherapists offer 9:00 AM–1:00 PM and 2:00 PM–5:00 PM slots; each doctor can be booked by multiple patients at different open times.
- Live token queue with per-doctor daily tokens, walk-in tokens, and senior or emergency priority with an audited reason
- "Call next" keeps one patient in consultation per doctor
- Waiting-room TV screen: a login-free link per hospital that shows the token being served and the next five, with no names

**Clinical**
- Consultations with vitals, diagnosis and e-prescriptions, plus a patient history timeline
- Digital pre-check: patients send symptoms, vitals and reports before the visit, and the doctor sees them inside the consultation
- Wards and beds, admissions, discharge and nursing notes
- Lab catalog and orders through to results; pharmacy stock with batches, FEFO dispensing and low-stock alerts

**Billing and reports**
- OPD, IPD, lab and pharmacy bills with partial payments, insurance splits and local payment methods (cash, card, JazzCash, EasyPaisa, bank transfer)
- Financial, clinical and operations dashboards, plus CSV and JSON export

**Portal and settings**
- Patient portal: book and cancel appointments, live queue position, pre-check, visit history and bills
- Hospital settings: name and logo, queue rules, senior age, average consultation time, TV display link and key
- Audit trail of changes and of every patient-record view, with filters by user, action and date
- Light and dark themes, mobile-friendly layouts, forgot and change password

## Screenshots

_All screenshots show the seeded demo data created by `npm run seed:demo` (Physiotherapy Demo Hospital)._

<table>
  <tr>
    <td align="center" width="33%"><b>Landing page</b></td>
    <td align="center" width="33%"><b>Login</b></td>
    <td align="center" width="34%"><b>Hospital admin dashboard</b></td>
  </tr>
  <tr>
    <td><img src="screenshots/01-landing-page.png" alt="Landing page" width="100%" /></td>
    <td><img src="screenshots/07-login.png" alt="Login screen" width="100%" /></td>
    <td><img src="screenshots/02-hospital-dashboard.png" alt="Hospital admin dashboard" width="100%" /></td>
  </tr>
  <tr>
    <td align="center"><b>Appointments queue</b></td>
    <td align="center"><b>Walk-in and priority</b></td>
    <td align="center"><b>Waiting-room TV display</b></td>
  </tr>
  <tr>
    <td><img src="screenshots/04-opd-queue.png" alt="Live OPD queue" width="100%" /></td>
    <td><img src="screenshots/08-walk-in-priority.png" alt="Walk-in token and priority patients" width="100%" /></td>
    <td><img src="screenshots/09-tv-display.png" alt="Waiting-room TV display" width="100%" /></td>
  </tr>
  <tr>
    <td align="center"><b>Patient portal</b></td>
    <td align="center"><b>Pre-check</b></td>
    <td align="center"><b>Billing and invoices</b></td>
  </tr>
  <tr>
    <td><img src="screenshots/03-patient-portal.png" alt="Patient portal" width="100%" /></td>
    <td><img src="screenshots/10-pre-check.png" alt="Pre-check form" width="100%" /></td>
    <td><img src="screenshots/06-billing-invoices.png" alt="Billing and invoices" width="100%" /></td>
  </tr>
  <tr>
    <td align="center"><b>Reports</b></td>
    <td align="center"><b>Platform super admin</b></td>
    <td align="center"><b>Dark mode</b></td>
  </tr>
  <tr>
    <td><img src="screenshots/11-reports.png" alt="Reports and analytics" width="100%" /></td>
    <td><img src="screenshots/12-super-admin.png" alt="Super admin hospital list" width="100%" /></td>
    <td><img src="screenshots/13-dark-mode.png" alt="Dashboard in dark mode" width="100%" /></td>
  </tr>
  <tr>
    <td align="center"><b>Phone view</b></td>
    <td align="center"><b>Audit logs</b></td>
    <td align="center"><b>Settings</b></td>
  </tr>
  <tr>
    <td><img src="screenshots/14-mobile-phone.png" alt="Reception queue on a phone" width="100%" /></td>
    <td><img src="screenshots/14-audit-logs.png" alt="Audit log viewer" width="100%" /></td>
    <td><img src="screenshots/15-settings.png" alt="Hospital settings" width="100%" /></td>
  </tr>
</table>

## Quick start

Needs Node 20.19 or newer. Run the backend and frontend in two terminals.

```bash
cd hms-backend
npm install
cp .env.example .env          # fill in the values from the table below
npm run seed:superadmin       # creates the one Platform Super Admin
npm run seed:demo             # optional: demo hospital with 12 months of sample data
npm run dev                   # http://localhost:5000
```

```bash
cd hms-frontend
npm install
cp .env.example .env          # VITE_API_URL=http://localhost:5000
npm run dev                   # http://localhost:3000
```

## Environment variables

Backend (`hms-backend/.env`):

| Variable | Used for |
| --- | --- |
| `MONGO_URI` | MongoDB Atlas connection string (the free M0 tier is enough) |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | Login token secret (at least 32 characters, or the app will not start) and token lifetime, e.g. `1d` |
| `CLIENT_URL` | Allowed frontend origins for CORS, comma separated, no wildcard. Include `http://localhost:3000` locally |
| `SUPER_ADMIN_NAME`, `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_PASSWORD` | Read only by `npm run seed:superadmin` |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | File uploads (free tier) |
| `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_FROM_NAME` | SMTP for password reset, reminders and alerts |
| `LEAD_NOTIFICATION_EMAIL` | Inbox for "Request a Demo" submissions |
| `CRON_SECRET` | Token Vercel sends to the cron endpoints; required on Vercel |
| `APP_TIMEZONE` | Timezone for "today" logic, default `Asia/Karachi` |
| `PORT` | Local dev port only |

Frontend (`hms-frontend/.env`): `VITE_API_URL`, the base URL of the backend. Only `VITE_` variables reach the browser, so keep secrets out of this file.

## Scripts

Backend:
- `npm run dev` / `npm start`: run the API with or without nodemon
- `npm test`: run the test suite
- `npm run seed:superadmin`: create the Platform Super Admin
- `npm run seed:demo`: rebuild the demo hospital (`-- --dry-run` to preview, `-- --force` to allow in production)
- `npm run sync:indexes`: sync database indexes after a schema change
- `npm run migrate:branding`: one-time move of the old TV display name into the hospital name
- `npm run check:auth`: auth regression checks over HTTP

Frontend:
- `npm run dev`, `npm run build`, `npm run preview`, `npm run lint`
- `npm run check:contrast`: WCAG contrast audit of every theme color pair, light and dark
- `npm run check:focus`: checks modals and forms for focus regressions
- `npm run check:cache`: checks that cached data is cleared on logout and user switch

## How it works

Every database query is scoped to the signed-in user's hospital by a request-level context (`AsyncLocalStorage`) and a Mongoose tenant plugin, so isolation does not depend on each controller remembering a filter. Aggregations must start with a `$match` on the current hospital, and the single deliberate bypass is `skipTenantScope`, which is easy to find by search.

The queue engine issues one token counter per doctor per day, uses partial unique indexes to prevent double booking and two patients in consultation with one doctor, and decides waiting order in one shared module (priority, then check-in time, then token). The queue, "Call next", the portal and the TV screen all use it.

On Vercel, `api/index.js` wraps the Express app for serverless use, and cron endpoints are protected by `CRON_SECRET`.

## Tests

`cd hms-backend && npm test` runs 145 tests in 9 files on Node's built-in test runner, against an in-memory MongoDB (`mongodb-memory-server`) and the real Express app (`supertest`). No Atlas connection or credentials are needed. The tests cover tenant isolation, the role-by-route matrix, hospital access rules, patient signup, the appointment and queue flow, the audit trail, the demo seed, hospital branding and API cache headers.

## Security

- Tenant isolation is enforced in the data layer and covered by tests.
- Passwords are bcrypt hashed and tokens expire. Five failed logins lock an account for 15 minutes. A wrong password and an unknown email return the same generic error, and a locked account gets a clear message with a countdown.
- Disabled users and suspended hospitals are blocked on the next request, not only at login.
- Patient signup never links to an existing record without an emailed code.
- API responses are sent with `Cache-Control: no-store`, and the browser cache is cleared on logout and when the user or hospital changes.
- `helmet` is enabled, and CORS is an explicit allow-list.
- Uploads are checked by file signature, not by the declared type. Pre-check reports are stored privately and opened through short-lived signed links.
- The waiting-room TV is the only login-free data endpoint: a 128-bit key compared in constant time, token numbers only, rate limited, and regenerating the key cancels every old link.
- The audit log never stores query strings, and 5xx errors hide internal details in production.
- `.env` files are git-ignored, and only `.env.example` is tracked.

## Deployment

1. Import the repository into Vercel twice: one project with Root Directory `hms-backend`, one with `hms-frontend`.
2. In the backend project, set every backend variable (including `CRON_SECRET`). Its `vercel.json` routes traffic through `api/index.js` and schedules the cron jobs.
3. In the frontend project, set `VITE_API_URL` to the deployed backend URL.
4. Set `CLIENT_URL` on the backend to the deployed frontend URL, then deploy both.
5. Run `npm run sync:indexes` against production whenever an index definition changes. This booking update removes the previous one-appointment-per-patient/doctor/day index while retaining the one-booking-per-doctor/time safeguard.

## License

Proprietary, all rights reserved.
# Niramoy — Healthcare & Diagnostic Center (Frontend)

Next.js (TypeScript) frontend for the Niramoy multi-branch healthcare and
diagnostic center platform. It connects to the Express backend
([healthcare-server](https://github.com/mdasaduzzamanminhaz3/healthcare-server))
for appointments, live queue, lab reports, billing and admin analytics.

## Tech stack

- Next.js App Router + TypeScript
- Tailwind CSS with shadcn-style UI primitives (`src/components/ui`)
- Socket.io client (live queue) with polling fallback
- Recharts (dashboard charts), Sonner (toasts), Lucide icons

## Getting started

```bash
git clone https://github.com/mdasaduzzamanminhaz3/healthcare-client.git
cd healthcare-client
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

### Environment

```
NEXT_PUBLIC_API_URL=https://healthcare-server-a825.onrender.com
```

> The backend only allows CORS from its `FRONTEND_URL` environment variable.
> For local development it must be `http://localhost:3000`. After deploying
> this frontend (e.g. on Vercel), set `FRONTEND_URL` on the Render backend
> service to the deployed frontend origin and redeploy the backend.

## Demo accounts

Password for all: `Demo@1234` (also available as one-click buttons on the
login page).

| Role | Email |
|---|---|
| Admin | admin@demo.health |
| Receptionist | reception@demo.health |
| Doctor | doctor@demo.health |
| Lab Tech | labtech@demo.health |
| Pathologist | pathologist@demo.health |
| Patient | patient@demo.health |

## Role-based dashboards

- **Patient** — book appointments with real slot availability, follow the live
  queue, view approved lab reports, invoices and notifications.
- **Doctor** — today's appointments, live queue with call-next, approve lab
  reports, patient history.
- **Receptionist** — book for patients, check patients in, create lab orders
  and invoices, record payments/discounts/refunds, billing summary.
- **Lab Tech** — move lab orders through sample collection and processing,
  submit reports for approval.
- **Pathologist** — approve reports (patients cannot see unapproved reports),
  correct approved reports as new versions.
- **Admin** — analytics charts, billing summary, audit log, everything above.

Navigation and pages are filtered by role; the backend enforces the same
rules server-side.

## Project structure

Same convention as the EcoTrack project: page implementations live in
clearly named files grouped by area, shared pieces in `components/`,
state in `context/`, network code in `services/`. Next.js needs `src/app`
for routing, so route files there are one-line wrappers that re-export
the real page from `src/views/` (`src/pages` would trigger the old
Pages Router, hence `views`).

```
src/
  app/                  routes only — thin wrappers + layouts
    page.tsx            -> views/landing/LandingPage
    login/ register/    -> views/auth/*
    dashboard/          -> views/dashboard/ (role folders, see below)
  views/                page implementations, grouped by area
    landing/            LandingPage + HeroVisual
    auth/               LoginPage, RegisterPage, AuthShell
    dashboard/          one folder per role, each listing that
                        role's pages (see views/dashboard/README.md)
      patient/          Overview, Book, Appointments, Queue, Lab,
                        Billing, Notifications
      doctor/           Overview, Appointments, Queue, Lab,
                        Patients, Notifications
      receptionist/     Overview, Book, Appointments, Queue, Lab,
                        Billing, Patients, Notifications
      lab-tech/         Overview, Lab, Patients, Notifications
      pathologist/      Overview, Lab, Patients, Notifications
      admin/            oversight pages (no booking/operations) + AdminPage
      shared/           actual page implementations + DashboardShell
                        (sidebar + mobile bottom nav + role guard);
                        role folders re-export from here, so shared
                        pages are written once, not duplicated
  components/           reusable pieces, grouped by purpose
    ui/                 primitives: button, card, input, badge,
                        skeleton, reveal
    brand/              Niramoy logo
    layout/             site header, mobile tab bar
    dashboard/          stat card, page header, empty state,
                        appointment card
    charts/             Recharts status charts
  context/              AuthContext (session state + useAuth)
  services/             api-client (fetch wrapper, token + refresh)
  lib/                  types + utils (formatting helpers)
```

Mobile uses an app-like bottom tab bar; desktop uses a sidebar.

## Deployment

Deploy on Vercel with `NEXT_PUBLIC_API_URL` set to the backend URL, then set
the backend's `FRONTEND_URL` (Render) to this frontend's origin.

All demo data is fictional.

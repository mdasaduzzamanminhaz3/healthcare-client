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
- **Admin** — analytics charts, billing summary, audit log, read-only oversight
  of appointments/lab/billing/patients (no booking or operational actions).

Navigation and pages are filtered by role; the backend enforces the same
rules server-side.

## Project structure

Everything lives under `src/app/` (Next.js App Router): the folder tree
is the URL tree. The dashboard has one folder per role, and each role
folder contains exactly the pages that role can open — so a patient's
booking page is `src/app/dashboard/patient/book/page.tsx` and its URL
is `/dashboard/patient/book`. `/dashboard` itself redirects to the
signed-in user's role home. Pages shared by several roles are written
once in `dashboard/_shared/` (underscore = private, not a route) and
each role's `page.tsx` re-exports it, so there is no duplicated code.

```
src/
  app/                    routes = folders (real page code lives here)
    page.tsx              landing page
    login/ register/      auth pages
    dashboard/
      page.tsx            redirects to /dashboard/<role>
      layout.tsx          DashboardShell (sidebar + mobile bottom nav)
      _shared/            shared page implementations + DashboardShell
                          (Overview, Book, Appointments, Queue, Lab,
                          Billing, Patients, Notifications)
      patient/            Overview, book, appointments, queue, lab,
                          billing, notifications
      doctor/             Overview, appointments, queue, lab,
                          patients, notifications
      receptionist/       Overview, book, appointments, queue, lab,
                          billing, patients, notifications
      lab-tech/           Overview, lab, patients, notifications
      pathologist/        Overview, lab, patients, notifications
      admin/              Overview, appointments, queue, lab, billing,
                          patients, notifications, analytics
  components/             reusable pieces, grouped by purpose
    ui/                   primitives: button, card, input, badge,
                          skeleton, reveal
    brand/                Niramoy logo
    layout/               site header, mobile tab bar
    landing/              hero visual
    auth/                 auth page shell
    dashboard/            stat card, page header, empty state,
                          appointment card
    charts/               Recharts status charts
  context/                AuthContext (session state + useAuth)
  services/               api-client (fetch wrapper, token + refresh)
  lib/                    types + utils (formatting, role URL helpers)
```

Mobile uses an app-like bottom tab bar; desktop uses a sidebar.
Opening another role's URL (e.g. a patient visiting
`/dashboard/admin/...`) redirects to your own role home, and the
backend enforces the same permissions server-side.

## Deployment

Deploy on Vercel with `NEXT_PUBLIC_API_URL` set to the backend URL, then set
the backend's `FRONTEND_URL` (Render) to this frontend's origin.

All demo data is fictional.

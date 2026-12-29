# Dashboard — role onujayi folder

Prottek role-er jonno alada folder. Folder khullei bujha jay oi role-er
ki ki page ache:

```
dashboard/
  patient/       Overview, Book, Appointments, Queue, Lab, Billing, Notifications
  doctor/        Overview, Appointments, Queue, Lab, Patients, Notifications
  receptionist/  Overview, Book, Appointments, Queue, Lab, Billing, Patients, Notifications
  lab-tech/      Overview, Lab, Patients, Notifications
  pathologist/   Overview, Lab, Patients, Notifications
  admin/         oversight page gula (booking/operation nai) + AdminPage
  shared/        ashol implementation gula + DashboardShell
```

## Shared page kivabe kaj kore

Besirvag page ekadhik role use kore (jemon LabPage patient, doctor,
lab-tech shobai dekhe — vitore role onujayi button/UI change hoy).
Tai implementation ek jaygay, `shared/` folder-e rakha, ar prottek
role folder-e oi page-er ekta file ache jeta shared theke re-export
kore. Code duplicate hoy na, kintu role folder khulle oi role-er
shob page ek nojore dekha jay.

Shudhu ekta role-er page hole implementation shoja oi role folder-ei
thake — jemon `admin/AdminPage.tsx`.

Notun page add korle: implementation `shared/`-e (ba role folder-e),
tarpor je je role page-ta pabe tader folder-e ekta re-export file,
`DashboardShell`-er NAV-e entry, ar `src/app/dashboard/`-e route wrapper.

URL ager motoi: `/dashboard`, `/dashboard/book`, `/dashboard/lab` …
Role folder shudhu code sajanor jonno, URL-e role-er naam ashe na.

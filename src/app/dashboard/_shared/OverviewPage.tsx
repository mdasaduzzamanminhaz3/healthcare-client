"use client";
import { useCallback, useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";
import { Bell, CalendarCheck, CalendarPlus, FlaskConical, Receipt, Users } from "lucide-react";
import { api } from "@/services/api-client";
import { useRequireRole } from "@/app/dashboard/_shared/DashboardShell";
import type { Appointment, Invoice, LabOrder } from "@/lib/types";
import { formatDate, localDateString, titleCase, formatTime, dashboardPath } from "@/lib/utils";
import { PageHeader, StatCard, EmptyState } from "@/components/dashboard/page-bits";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ListSkeleton } from "@/components/ui/skeleton";
import { StatusBarChart } from "@/components/charts/status-charts";

function countBy<T extends { status: string }>(rows: T[]) {
  return rows.reduce<Record<string, number>>((acc, r) => ({ ...acc, [r.status]: (acc[r.status] ?? 0) + 1 }), {});
}

export default function OverviewPage() {
  const { user } = useRequireRole("PATIENT", "DOCTOR", "RECEPTIONIST", "LAB_TECH", "PATHOLOGIST", "ADMIN");
  const [appointments, setAppointments] = useState<Appointment[] | null>(null);
  const [lab, setLab] = useState<LabOrder[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [unread, setUnread] = useState(0);
  const [analytics, setAnalytics] = useState<any>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    if (!user) return;
    setError("");
    if (["PATIENT", "DOCTOR", "RECEPTIONIST", "ADMIN"].includes(user.role))
      api<Appointment[]>("/api/appointments").then(setAppointments)
        .catch((err) => { setAppointments([]); setError(err instanceof Error ? err.message : "Could not load appointments."); });
    else setAppointments([]);
    api<LabOrder[]>("/api/lab/orders").then(setLab).catch(() => {});
    if (["PATIENT", "RECEPTIONIST", "ADMIN"].includes(user.role))
      api<Invoice[]>("/api/billing/invoices").then(setInvoices).catch(() => {});
    api<any>("/api/notifications").then((d) => setUnread(d?.unreadCount ?? 0)).catch(() => {});
    if (user.role === "ADMIN") api<any>("/api/admin/analytics").then(setAnalytics).catch(() => {});
  }, [user]);
  useEffect(load, [load]);

  if (!user) return null;
  const today = localDateString();
  const upcoming = (appointments ?? [])
    .filter((a) => ["CONFIRMED", "CHECKED_IN", "IN_PROGRESS"].includes(a.status)
      && (a.appointmentDate ?? "").slice(0, 10) >= today)
    .sort((a, b) => `${a.appointmentDate} ${a.slotTime}`.localeCompare(`${b.appointmentDate} ${b.slotTime}`));
  const due = invoices.reduce((s, i) => s + Number(i.dueAmount ?? 0), 0);
  const todayCount = (appointments ?? []).filter((a) => (a.appointmentDate ?? "").slice(0, 10) === today
    && a.status !== "CANCELLED").length;
  const labPending = lab.filter((l) => l.status === "PENDING_APPROVAL").length;
  const labInProgress = lab.filter((l) => ["ORDERED", "SAMPLE_COLLECTED", "IN_LAB_PROCESSING"].includes(l.status)).length;

  return (
    <div>
      <PageHeader title={`Assalamu alaikum, ${(user.name || user.email || "there").split(" ")[0]}`}
        description={`${titleCase(user.role)} dashboard · ${formatDate(localDateString())}`}
        action={["PATIENT", "RECEPTIONIST"].includes(user.role)
          ? <Link href={user ? dashboardPath(user.role, "book") : "/login"}><Button><CalendarPlus className="h-4 w-4" /> Book appointment</Button></Link> : undefined} />
      <div className="stagger grid grid-cols-2 gap-3.5 sm:gap-4 xl:grid-cols-4">
        {["LAB_TECH", "PATHOLOGIST"].includes(user.role)
          ? <StatCard label="Samples in progress" value={labInProgress} hint={`${labPending} pending approval`} icon={<CalendarCheck className="h-5 w-5" />} />
          : <StatCard label="Upcoming appointments" value={appointments === null ? "…" : upcoming.length} icon={<CalendarCheck className="h-5 w-5" />} />}
        <StatCard tone="orange" label="Lab orders" value={lab.length} hint={`${lab.filter((l) => l.status === "PENDING_APPROVAL").length} pending approval`} icon={<FlaskConical className="h-5 w-5" />} />
        {["PATIENT", "RECEPTIONIST", "ADMIN"].includes(user.role)
          ? <StatCard tone="emerald" label="Outstanding due" value={`৳${due.toLocaleString()}`} icon={<Receipt className="h-5 w-5" />} />
          : user.role === "DOCTOR"
            ? <StatCard tone="sky" label="Appointments today" value={appointments === null ? "…" : todayCount} hint={`${upcoming.length} upcoming`} icon={<Users className="h-5 w-5" />} />
            : user.role === "PATHOLOGIST"
              ? <StatCard tone="sky" label="Reports awaiting approval" value={labPending} hint={`${lab.length} lab orders total`} icon={<Users className="h-5 w-5" />} />
              : <StatCard tone="sky" label="Samples in progress" value={labInProgress} hint={`${labPending} pending approval`} icon={<Users className="h-5 w-5" />} />}
        <StatCard tone="orange" label="Unread notifications" value={unread} icon={<Bell className="h-5 w-5" />} />
      </div>

      <div className="stagger mt-5 grid gap-4 lg:grid-cols-2">
        {!["LAB_TECH", "PATHOLOGIST"].includes(user.role) && (
        <Card><CardHeader><CardTitle>Appointments by status</CardTitle></CardHeader>
          <CardContent><StatusBarChart data={analytics?.appointmentsByStatus ?? countBy(appointments ?? [])} /></CardContent></Card>)}
        <Card><CardHeader><CardTitle>Lab orders by status</CardTitle></CardHeader>
          <CardContent><StatusBarChart data={analytics?.labOrdersByStatus ?? countBy(lab)} /></CardContent></Card>
      </div>

      {!["LAB_TECH", "PATHOLOGIST"].includes(user.role) && (
      <Card className="mt-5"><CardHeader><CardTitle>Upcoming appointments</CardTitle></CardHeader>
        <CardContent>
          {appointments === null ? <ListSkeleton rows={3} /> : error
            ? <EmptyState message={error} onRetry={() => { setAppointments(null); load(); }} />
            : upcoming.length === 0
            ? <EmptyState message="No upcoming appointments." />
            : <ul className="divide-y divide-slate-100">{upcoming.slice(0, 6).map((a, i) => (
                <li key={a.id} className="anim-rise flex flex-wrap items-center justify-between gap-2 py-3" style={{ "--d": `${i * 60}ms` } as CSSProperties}>
                  <div>
                    <p className="text-sm font-medium text-slate-900">{(user.role === "PATIENT" ? a.doctorName : a.patientName) ?? a.doctorName ?? a.patientName ?? "Appointment"} · Serial #{a.serialNumber}</p>
                    <p className="text-xs text-slate-500">{formatDate(a.appointmentDate)} at {formatTime(a.slotTime)} · {a.branchName}</p>
                  </div>
                  <StatusBadge status={a.status} />
                </li>))}</ul>}
        </CardContent></Card>)}
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CalendarCheck, CalendarPlus, FlaskConical, Receipt, Users } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Appointment, Invoice, LabOrder } from "@/lib/types";
import { formatDate, titleCase, formatTime } from "@/lib/utils";
import { PageHeader, StatCard, EmptyState } from "@/components/shared/page-bits";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ListSkeleton } from "@/components/ui/skeleton";
import { StatusBarChart } from "@/components/charts/status-charts";

function countBy<T extends { status: string }>(rows: T[]) {
  return rows.reduce<Record<string, number>>((acc, r) => ({ ...acc, [r.status]: (acc[r.status] ?? 0) + 1 }), {});
}

export default function OverviewPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[] | null>(null);
  const [lab, setLab] = useState<LabOrder[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [unread, setUnread] = useState(0);
  const [analytics, setAnalytics] = useState<any>(null);

  useEffect(() => {
    if (!user) return;
    api<Appointment[]>("/api/appointments").then(setAppointments).catch(() => setAppointments([]));
    api<LabOrder[]>("/api/lab/orders").then(setLab).catch(() => {});
    if (["PATIENT", "RECEPTIONIST", "ADMIN"].includes(user.role))
      api<Invoice[]>("/api/billing/invoices").then(setInvoices).catch(() => {});
    api<any>("/api/notifications").then((d) => setUnread(d?.unreadCount ?? 0)).catch(() => {});
    if (user.role === "ADMIN") api<any>("/api/admin/analytics").then(setAnalytics).catch(() => {});
  }, [user]);

  if (!user) return null;
  const upcoming = (appointments ?? []).filter((a) => ["CONFIRMED", "CHECKED_IN", "IN_PROGRESS"].includes(a.status));
  const due = invoices.reduce((s, i) => s + Number(i.dueAmount ?? 0), 0);

  return (
    <div>
      <PageHeader title={`Assalamu alaikum, ${(user.name ?? user.email).split(" ")[0]}`}
        description={`${titleCase(user.role)} dashboard · ${formatDate(new Date().toISOString())}`}
        action={["PATIENT", "RECEPTIONIST", "ADMIN"].includes(user.role)
          ? <Link href="/dashboard/book"><Button><CalendarPlus className="h-4 w-4" /> Book appointment</Button></Link> : undefined} />
      <div className="grid grid-cols-2 gap-3.5 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Upcoming appointments" value={appointments === null ? "…" : upcoming.length} icon={<CalendarCheck className="h-5 w-5" />} />
        <StatCard tone="orange" label="Lab orders" value={lab.length} hint={`${lab.filter((l) => l.status === "PENDING_APPROVAL").length} pending approval`} icon={<FlaskConical className="h-5 w-5" />} />
        {["PATIENT", "RECEPTIONIST", "ADMIN"].includes(user.role)
          ? <StatCard tone="emerald" label="Outstanding due" value={`৳${due.toLocaleString()}`} icon={<Receipt className="h-5 w-5" />} />
          : <StatCard tone="sky" label="Patients in system" value={analytics?.totalPatients ?? "—"} icon={<Users className="h-5 w-5" />} />}
        <StatCard tone="orange" label="Unread notifications" value={unread} icon={<Bell className="h-5 w-5" />} />
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <Card><CardHeader><CardTitle>Appointments by status</CardTitle></CardHeader>
          <CardContent><StatusBarChart data={analytics?.appointmentsByStatus ?? countBy(appointments ?? [])} /></CardContent></Card>
        <Card><CardHeader><CardTitle>Lab orders by status</CardTitle></CardHeader>
          <CardContent><StatusBarChart data={analytics?.labOrdersByStatus ?? countBy(lab)} /></CardContent></Card>
      </div>

      <Card className="mt-5"><CardHeader><CardTitle>Upcoming appointments</CardTitle></CardHeader>
        <CardContent>
          {appointments === null ? <ListSkeleton rows={3} /> : upcoming.length === 0
            ? <EmptyState message="No upcoming appointments." />
            : <ul className="divide-y divide-slate-100">{upcoming.slice(0, 6).map((a) => (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{a.doctorName ?? a.patientName ?? "Appointment"} · Serial #{a.serialNumber}</p>
                    <p className="text-xs text-slate-500">{formatDate(a.appointmentDate)} at {formatTime(a.slotTime)} · {a.branchName}</p>
                  </div>
                  <StatusBadge status={a.status} />
                </li>))}</ul>}
        </CardContent></Card>
    </div>
  );
}

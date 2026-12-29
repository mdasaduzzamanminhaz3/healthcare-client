"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { CalendarPlus } from "lucide-react";
import { api } from "@/services/api-client";
import { useRequireRole } from "@/app/dashboard/_shared/DashboardShell";
import type { Appointment } from "@/lib/types";
import { PageHeader, EmptyState } from "@/components/dashboard/page-bits";
import { AppointmentCard } from "@/components/dashboard/appointment-card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { titleCase, dashboardPath } from "@/lib/utils";
import { ListSkeleton } from "@/components/ui/skeleton";

export default function AppointmentsPage() {
  const { user } = useRequireRole("PATIENT", "DOCTOR", "RECEPTIONIST", "ADMIN");
  const [rows, setRows] = useState<Appointment[] | null>(null);
  const [status, setStatus] = useState("");
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const load = useCallback(() => {
    setError("");
    api<Appointment[]>(`/api/appointments${status ? `?status=${status}` : ""}`).then(setRows)
      .catch((err) => { setRows([]); setError(err instanceof Error ? err.message : "Could not load appointments."); });
  }, [status]);
  useEffect(load, [load]);

  async function cancel(a: Appointment) {
    const who = user?.role === "PATIENT" ? (a.doctorName ?? "your doctor") : (a.patientName ?? "this patient");
    if (!window.confirm(`Cancel the appointment for ${who} (serial #${a.serialNumber})? The slot will become free again.`)) return;
    setBusyId(a.id);
    try { await api(`/api/appointments/${a.id}/cancel`, { method: "PATCH" }); toast.success("Appointment cancelled. The slot is free again."); load(); }
    catch (err) { toast.error(err instanceof Error ? err.message : "Cancel failed"); }
    finally { setBusyId(""); }
  }
  async function checkIn(a: Appointment) {
    setBusyId(a.id);
    try { await api(`/api/queue/check-in/${a.id}`, { method: "POST" }); toast.success(`${a.patientName ?? "Patient"} checked in to the queue`); load(); }
    catch (err) { toast.error(err instanceof Error ? err.message : "Check-in failed"); }
    finally { setBusyId(""); }
  }
  const canCheckIn = user && user.role === "RECEPTIONIST";
  const canCancel = user && ["PATIENT", "RECEPTIONIST", "DOCTOR"].includes(user.role);
  return (
    <div>
      <PageHeader title="Appointments" description="Serial numbers, slots and status in one place."
        action={<div className="flex gap-2">
          <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-40">
            <option value="">All statuses</option>
            {["CONFIRMED", "CHECKED_IN", "IN_PROGRESS", "COMPLETED", "CANCELLED"].map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}
          </Select>
          {user && ["PATIENT", "RECEPTIONIST"].includes(user.role) &&
            <Link href={user ? dashboardPath(user.role, "book") : "/login"}><Button><CalendarPlus className="h-4 w-4" /> Book</Button></Link>}
        </div>} />
      {rows === null ? <ListSkeleton /> : error ? <EmptyState message={error} onRetry={() => { setRows(null); load(); }} />
        : rows.length === 0 ? <EmptyState message="No appointments found." />
        : <div className="space-y-3">{rows.map((a) => (
            <AppointmentCard key={a.id} appointment={a} busy={busyId === a.id} viewerRole={user?.role}
              onCancel={canCancel ? cancel : undefined} onCheckIn={canCheckIn ? checkIn : undefined} />
          ))}</div>}
    </div>
  );
}

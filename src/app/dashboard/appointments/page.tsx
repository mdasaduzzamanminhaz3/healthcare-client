"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { CalendarPlus } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Appointment } from "@/lib/types";
import { PageHeader, EmptyState } from "@/components/shared/page-bits";
import { AppointmentCard } from "@/components/appointments/appointment-card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { titleCase } from "@/lib/utils";
import { ListSkeleton } from "@/components/ui/skeleton";

export default function AppointmentsPage() {
  const { user } = useAuth();
  const [rows, setRows] = useState<Appointment[] | null>(null);
  const [status, setStatus] = useState("");
  const [busyId, setBusyId] = useState("");
  const load = useCallback(() => {
    api<Appointment[]>(`/api/appointments${status ? `?status=${status}` : ""}`).then(setRows).catch(() => setRows([]));
  }, [status]);
  useEffect(load, [load]);

  async function cancel(a: Appointment) {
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
  const canCheckIn = user && ["RECEPTIONIST", "ADMIN"].includes(user.role);
  return (
    <div>
      <PageHeader title="Appointments" description="Serial numbers, slots and status in one place."
        action={<div className="flex gap-2">
          <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-40">
            <option value="">All statuses</option>
            {["CONFIRMED", "CHECKED_IN", "IN_PROGRESS", "COMPLETED", "CANCELLED"].map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}
          </Select>
          {user && ["PATIENT", "RECEPTIONIST", "ADMIN"].includes(user.role) &&
            <Link href="/dashboard/book"><Button><CalendarPlus className="h-4 w-4" /> Book</Button></Link>}
        </div>} />
      {rows === null ? <ListSkeleton /> : rows.length === 0 ? <EmptyState message="No appointments found." />
        : <div className="space-y-3">{rows.map((a) => (
            <AppointmentCard key={a.id} appointment={a} busy={busyId === a.id}
              onCancel={cancel} onCheckIn={canCheckIn ? checkIn : undefined} />
          ))}</div>}
    </div>
  );
}

"use client";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import type { Appointment, Role } from "@/lib/types";
import { formatDate, formatTime } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function AppointmentCard({ appointment, onCancel, onCheckIn, busy, viewerRole }: {
  appointment: Appointment;
  viewerRole?: Role;
  onCancel?: (a: Appointment) => void;
  onCheckIn?: (a: Appointment) => void;
  busy?: boolean;
}) {
  const a = appointment;
  // Patients care who they are seeing; staff care who is coming.
  const primary = viewerRole && viewerRole !== "PATIENT"
    ? a.patientName ?? a.doctorName ?? "Appointment"
    : a.doctorName ?? a.patientName ?? "Appointment";
  const secondary = viewerRole && viewerRole !== "PATIENT" && a.doctorName && a.patientName
    ? `with ${a.doctorName}` : null;
  return (
    <Card><CardContent className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 flex-col items-center justify-center rounded-xl bg-blue-50 text-blue-800">
          <span className="text-[10px] font-semibold uppercase">Serial</span>
          <span className="text-xl font-bold leading-none">{a.serialNumber}</span>
        </div>
        <div>
          <p className="font-semibold text-slate-900">{primary}</p>
          {(a.healthId || secondary) && <p className="text-xs font-medium text-blue-700">{[a.healthId, secondary].filter(Boolean).join(" · ")}</p>}
          <p className="mt-1 flex flex-wrap gap-x-3 text-xs text-slate-500">
            <span className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />{formatDate(a.appointmentDate)}</span>
            <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{formatTime(a.slotTime)}</span>
            <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{a.branchName}</span>
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <StatusBadge status={a.status} />
        {onCheckIn && a.status === "CONFIRMED" && <Button size="sm" disabled={busy} onClick={() => onCheckIn(a)}>Check in</Button>}
        {onCancel && ["CONFIRMED", "CHECKED_IN"].includes(a.status) &&
          <Button size="sm" variant="outline" disabled={busy} onClick={() => onCancel(a)}>Cancel</Button>}
      </div>
    </CardContent></Card>
  );
}

"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { toast } from "sonner";
import { Megaphone, Radio, Users } from "lucide-react";
import { api, API_URL, getAccessToken } from "@/services/api-client";
import { useRequireRole } from "@/views/dashboard/shared/DashboardShell";
import type { Doctor, QueueState } from "@/lib/types";
import { PageHeader, StatCard, EmptyState } from "@/components/dashboard/page-bits";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/badge";
import { ListSkeleton } from "@/components/ui/skeleton";
import { cn, formatTime, localDateString } from "@/lib/utils";

export default function QueuePage() {
  const { user } = useRequireRole("PATIENT", "DOCTOR", "RECEPTIONIST", "ADMIN");
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState(localDateString());
  const [queue, setQueue] = useState<QueueState | null>(null);
  const [live, setLive] = useState(false);
  const [busy, setBusy] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    api<Doctor[]>("/api/doctors").then((d) => {
      const named = d.filter((x) => x.fullName);
      setDoctors(named);
      setDoctorId(named[0]?.id ?? "");
    }).catch(() => {});
  }, []);

  const load = useCallback(() => {
    if (!doctorId) return;
    api<QueueState>(`/api/queue/${doctorId}/${date}`).then(setQueue).catch(() => setQueue(null));
  }, [doctorId, date]);
  useEffect(load, [load]);

  useEffect(() => {
    if (!doctorId) return;
    const socket = io(API_URL, { auth: { token: getAccessToken() }, transports: ["websocket", "polling"] });
    socketRef.current = socket;
    socket.on("connect", () => { setLive(true); socket.emit("queue:join", { doctorId, date }); });
    socket.on("disconnect", () => setLive(false));
    socket.on("queue:updated", (state: QueueState) => setQueue(state));
    const poll = setInterval(load, 20000);
    return () => { clearInterval(poll); socket.emit("queue:leave", { doctorId, date }); socket.disconnect(); };
  }, [doctorId, date, load]);

  async function callNext() {
    setBusy(true);
    try {
      const res = await api<any>(`/api/queue/${doctorId}/call-next`, { method: "POST", body: JSON.stringify({ date }) });
      toast.success(res?.serialNumber ? `Serial #${res.serialNumber} called` : "Next patient called");
      load();
    } catch (err) { toast.error(err instanceof Error ? err.message : "No patient waiting"); }
    finally { setBusy(false); }
  }
  async function setStatus(entryId: string, status: string, patientName?: string) {
    if (status === "SKIPPED" && !window.confirm(`Skip ${patientName ?? "this patient"} in the queue? They can be restored afterwards.`)) return;
    try { await api(`/api/queue/${entryId}/status`, { method: "PATCH", body: JSON.stringify({ status }) }); load(); }
    catch (err) { toast.error(err instanceof Error ? err.message : "Status update failed"); }
  }

  const canManage = user && ["DOCTOR", "RECEPTIONIST", "ADMIN"].includes(user.role);
  const entries = queue?.entries ?? [];
  return (
    <div>
      <PageHeader title="Live queue" description="Updates in real time — no refreshing needed."
        action={<span className={cn("flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold",
          live ? "border-blue-200 bg-blue-50 text-blue-800" : "border-slate-200 bg-white text-slate-500")}>
          <Radio className={cn("h-4 w-4", live && "live-dot")} />{live ? "LIVE" : "Polling"}</span>} />
      <Card className="mb-5"><CardContent className="grid gap-3 sm:grid-cols-2">
        <div><Label>Doctor</Label>
          <Select value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
            {doctors.map((d) => <option key={d.id} value={d.id}>{d.fullName} — {d.specialization}</option>)}
          </Select></div>
        <div><Label>Date</Label><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
      </CardContent></Card>

      <div className="stagger grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        <StatCard label="Now serving serial" value={queue?.currentSerial ?? "—"} icon={<Megaphone className="h-5 w-5" />} />
        <StatCard label="Waiting patients" value={queue?.waitingCount ?? 0} icon={<Users className="h-5 w-5" />} />
        <Card><CardContent className="flex h-full items-center">
          {canManage
            ? <Button className="w-full" size="lg" disabled={busy} onClick={callNext}><Megaphone className="h-5 w-5" /> Call next patient</Button>
            : <p className="text-sm text-slate-500">Your serial will be called here and by notification.</p>}
        </CardContent></Card>
      </div>

      <Card className="mt-5"><CardHeader><CardTitle>Queue</CardTitle></CardHeader><CardContent>
        {queue === null ? <ListSkeleton rows={3} /> : entries.length === 0
          ? <EmptyState message="Nobody has checked in for this doctor and date yet." />
          : <ul className="divide-y divide-slate-100">{entries.map((e) => (
              <li key={e.id} className={cn("flex flex-wrap items-center justify-between gap-2 py-3",
                e.status === "CALLED" && "rounded-lg bg-blue-50 px-3")}>
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 font-bold text-slate-800">{e.serialNumber}</span>
                  <div><p className="text-sm font-medium text-slate-900">{e.patientName ?? "Patient"}</p>
                  <p className="text-xs text-slate-500">{e.healthId ?? ""}{e.slotTime ? ` · slot ${formatTime(e.slotTime)}` : ""}</p></div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={e.status} />
                  {canManage && e.status === "WAITING" && <Button size="sm" variant="outline" onClick={() => setStatus(e.id, "SKIPPED", e.patientName)}>Skip</Button>}
                  {canManage && e.status === "SKIPPED" && <Button size="sm" variant="outline" onClick={() => setStatus(e.id, "WAITING")}>Restore</Button>}
                  {canManage && ["CALLED", "IN_CONSULTATION"].includes(e.status) && <Button size="sm" variant="soft" onClick={() => setStatus(e.id, "DONE")}>Done</Button>}
                </div>
              </li>))}</ul>}
      </CardContent></Card>
    </div>
  );
}

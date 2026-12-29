"use client";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Doctor, Patient, Slot } from "@/lib/types";
import { formatMoney, cn, formatTime } from "@/lib/utils";
import { PageHeader, EmptyState } from "@/components/shared/page-bits";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

function nextDays(count: number) {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() + i);
    return d.toISOString().slice(0, 10);
  });
}

function BookForm() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const [doctors, setDoctors] = useState<Doctor[] | null>(null);
  const [doctorId, setDoctorId] = useState(params.get("doctorId") ?? "");
  const [date, setDate] = useState(nextDays(14)[1]);
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [slotTime, setSlotTime] = useState("");
  const [patientQuery, setPatientQuery] = useState("");
  const [patients, setPatients] = useState<Patient[]>([]);
  const [patientId, setPatientId] = useState("");
  const [busy, setBusy] = useState(false);
  const isStaffBooking = user && ["RECEPTIONIST", "ADMIN"].includes(user.role);

  useEffect(() => {
    api<Doctor[]>("/api/doctors").then((d) => {
      const named = d.filter((x) => x.fullName);
      setDoctors(named);
      setDoctorId((prev) => prev || named[0]?.id || "");
    }).catch(() => setDoctors([]));
  }, []);

  const loadSlots = useCallback(() => {
    if (!doctorId || !date) return;
    setSlots(null); setSlotTime("");
    api<any>(`/api/doctors/${doctorId}/slots?date=${date}`)
      .then((d) => setSlots(d?.slots ?? []))
      .catch(() => setSlots([]));
  }, [doctorId, date]);
  useEffect(loadSlots, [loadSlots]);

  useEffect(() => {
    if (!isStaffBooking || patientQuery.trim().length < 2) return;
    const t = setTimeout(() => {
      api<Patient[]>(`/api/patients/search?q=${encodeURIComponent(patientQuery)}`).then(setPatients).catch(() => setPatients([]));
    }, 350);
    return () => clearTimeout(t);
  }, [patientQuery, isStaffBooking]);

  const doctor = doctors?.find((d) => d.id === doctorId);

  async function book() {
    if (!slotTime) return toast.error("Please choose a slot first");
    if (isStaffBooking && !patientId) return toast.error("Please select a patient first");
    setBusy(true);
    try {
      const a = await api<any>("/api/appointments", {
        method: "POST",
        headers: { "Idempotency-Key": crypto.randomUUID() },
        body: JSON.stringify({ doctorId, branchId: doctor?.primaryBranchId, appointmentDate: date, slotTime, ...(patientId ? { patientId } : {}) }),
      });
      toast.success(`Appointment booked. Your serial is #${a.serialNumber}`);
      router.push("/dashboard/appointments");
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) { toast.error("That slot was just taken. Please pick another."); loadSlots(); }
      else toast.error(err instanceof Error ? err.message : "Booking failed");
    } finally { setBusy(false); }
  }

  return (
    <div>
      <PageHeader title="Book appointment" description="Real available slots — once booked, your serial is guaranteed." />
      <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Card className="min-w-0"><CardHeader><CardTitle>1. Doctor & date</CardTitle></CardHeader><CardContent className="space-y-4">
          {isStaffBooking && (
            <div>
              <Label>Patient (search by name, phone or Health ID)</Label>
              <Input value={patientQuery} onChange={(e) => { setPatientQuery(e.target.value); setPatientId(""); }} placeholder="e.g. Karim or PT-2026-0001" />
              {patients.length > 0 && !patientId && (
                <ul className="mt-2 divide-y divide-slate-100 rounded-lg border border-slate-200">
                  {patients.map((p) => (
                    <li key={p.id}><button className="flex w-full items-center justify-between px-3 py-2.5 text-left text-sm hover:bg-blue-50"
                      onClick={() => { setPatientId(p.id); setPatientQuery(`${p.fullName} (${p.healthId})`); }}>
                      <span className="font-medium text-slate-800">{p.fullName}</span><span className="text-blue-700">{p.healthId}</span>
                    </button></li>
                  ))}
                </ul>
              )}
            </div>
          )}
          <div>
            <Label>Doctor</Label>
            {doctors === null ? <Skeleton className="h-10" /> : (
              <Select value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
                {doctors.map((d) => <option key={d.id} value={d.id}>{d.fullName} — {d.specialization} ({d.branchCode})</option>)}
              </Select>
            )}
          </div>
          <div>
            <Label>Date</Label>
            <div className="flex max-w-full gap-2 overflow-x-auto pb-2 [-webkit-overflow-scrolling:touch]">
              {nextDays(14).map((d) => {
                const dt = new Date(d + "T00:00:00");
                return (
                  <button key={d} onClick={() => setDate(d)}
                    className={cn("flex w-16 shrink-0 flex-col items-center rounded-xl border px-2 py-2.5 text-sm",
                      date === d ? "border-blue-700 bg-blue-700 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-blue-300")}>
                    <span className="text-[11px] font-medium uppercase">{dt.toLocaleDateString("en-GB", { weekday: "short" })}</span>
                    <span className="text-base font-bold">{dt.getDate()}</span>
                    <span className="text-[11px]">{dt.toLocaleDateString("en-GB", { month: "short" })}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </CardContent></Card>

        <Card className="min-w-0"><CardHeader><CardTitle>2. Available slots</CardTitle></CardHeader><CardContent>
          {slots === null ? <div className="grid grid-cols-3 gap-2">{Array.from({ length: 9 }).map((_, i) => <Skeleton key={i} className="h-10" />)}</div>
            : slots.length === 0 ? <EmptyState message="Doctor is not available on this day. Try another date." />
            : <div className="grid grid-cols-3 gap-2">
                {slots.map((s) => (
                  <button key={s.slotTime} disabled={!s.available} onClick={() => setSlotTime(s.slotTime)}
                    className={cn("h-10 rounded-lg border text-sm font-medium",
                      slotTime === s.slotTime ? "border-blue-700 bg-blue-700 text-white"
                        : s.available ? "border-slate-200 bg-white text-slate-700 hover:border-blue-400"
                        : "cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300 line-through")}>
                    {formatTime(s.slotTime)}
                  </button>
                ))}
              </div>}
          {doctor && (
            <div className="mt-5 space-y-1.5 border-t border-slate-100 pt-4 text-sm text-slate-600">
              <p className="flex justify-between"><span>Doctor</span><span className="font-medium text-slate-900">{doctor.fullName}</span></p>
              <p className="flex justify-between"><span>Branch</span><span className="font-medium text-slate-900">{doctor.branchName}</span></p>
              <p className="flex justify-between"><span>Consultation fee</span><span className="font-medium text-slate-900">{formatMoney(doctor.consultationFee)}</span></p>
            </div>
          )}
          <Button className="mt-5 w-full" size="lg" disabled={busy || !slotTime} onClick={book}>
            {busy ? "Booking…" : slotTime ? `Confirm booking at ${formatTime(slotTime)}` : "Select a slot"}
          </Button>
        </CardContent></Card>
      </div>
    </div>
  );
}
export default function BookPage() { return <Suspense><BookForm /></Suspense>; }

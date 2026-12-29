"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Search } from "lucide-react";
import { api, ApiError } from "@/services/api-client";
import { useRequireRole } from "@/views/dashboard/shared/DashboardShell";
import { ListSkeleton } from "@/components/ui/skeleton";
import type { Patient } from "@/lib/types";
import { formatDate, formatTime, initialOf } from "@/lib/utils";
import { PageHeader, EmptyState } from "@/components/dashboard/page-bits";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/badge";

export default function PatientsPage() {
  const { user } = useRequireRole("DOCTOR", "RECEPTIONIST", "LAB_TECH", "PATHOLOGIST", "ADMIN");
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [patients, setPatients] = useState<Patient[] | null>(null);
  const [history, setHistory] = useState<any>(null);
  const [editing, setEditing] = useState<Patient | null>(null);
  const [phone, setPhone] = useState("");

  useEffect(() => {
    // Empty query returns 400 from the API — don't fire it at all.
    if (!query.trim()) { setPatients(null); setSearching(false); return; }
    setSearching(true);
    const t = setTimeout(() => {
      api<Patient[]>(`/api/patients/search?q=${encodeURIComponent(query)}`)
        .then(setPatients).catch(() => setPatients([]))
        .finally(() => setSearching(false));
    }, 350);
    return () => clearTimeout(t);
  }, [query]);

  async function viewHistory(p: Patient) {
    try { setHistory(await api<any>(`/api/patients/${p.id}/history`)); }
    catch (err) { toast.error(err instanceof Error ? err.message : "History failed"); }
  }
  async function savePhone() {
    if (!editing) return;
    try {
      const updated = await api<Patient>(`/api/patients/${editing.id}`, { method: "PATCH", body: JSON.stringify({ version: editing.version, phone }) });
      toast.success("Patient updated");
      setPatients((rows) => rows?.map((r) => (r.id === updated.id ? { ...r, ...updated } : r)) ?? rows);
      setEditing(null);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) toast.error("Someone else edited this patient. Refresh and review the latest data.");
      else toast.error(err instanceof Error ? err.message : "Update failed");
    }
  }

  return (
    <div>
      <PageHeader title="Patients" description="One Health ID across all branches. Edits are protected by optimistic locking." />
      <div className="relative mb-5 w-full max-w-xl">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input className="pl-9" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, phone or Health ID" />
      </div>
      {history && (
        <Card className="mb-5 border-blue-200"><CardHeader><CardTitle>{history.patient?.fullName} — {history.patient?.healthId}</CardTitle></CardHeader>
          <CardContent className="grid gap-5 md:grid-cols-3">
            <div><h4 className="mb-2 text-sm font-semibold">Appointments ({history.appointments?.length ?? 0})</h4>
              <ul className="space-y-2 text-sm">{(history.appointments ?? []).slice(0, 5).map((a: any) => (
                <li key={a.id} className="flex items-center justify-between gap-2"><span>{formatDate(a.appointmentDate)} · {formatTime(a.slotTime)}</span><StatusBadge status={a.status} /></li>))}</ul></div>
            <div><h4 className="mb-2 text-sm font-semibold">Lab orders ({history.labOrders?.length ?? 0})</h4>
              <ul className="space-y-2 text-sm">{(history.labOrders ?? []).slice(0, 5).map((l: any) => (
                <li key={l.id} className="flex items-center justify-between gap-2"><span>{l.testName}</span><StatusBadge status={l.status} /></li>))}</ul></div>
            <div><h4 className="mb-2 text-sm font-semibold">Invoices ({history.invoices?.length ?? 0})</h4>
              <ul className="space-y-2 text-sm">{(history.invoices ?? []).slice(0, 5).map((i: any) => (
                <li key={i.id} className="flex items-center justify-between gap-2"><span>{formatDate(i.createdAt)}</span><StatusBadge status={i.status} /></li>))}</ul></div>
            <Button variant="ghost" size="sm" onClick={() => setHistory(null)}>Close history</Button>
          </CardContent></Card>
      )}
      {editing && (
        <Card className="mb-5 border-blue-200"><CardHeader><CardTitle>Edit {editing.fullName} ({editing.healthId})</CardTitle></CardHeader>
          <CardContent className="flex flex-wrap items-end gap-3">
            <div className="w-full min-w-0 flex-1 sm:w-64 sm:flex-none"><Label>Phone</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
            <Button onClick={savePhone}>Save</Button>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
          </CardContent></Card>
      )}
      {searching ? <ListSkeleton rows={3} />
        : patients === null ? <EmptyState message="Search by name, phone or Health ID to find a patient." />
        : patients.length === 0 ? <EmptyState message="No patient matched that search. Try a name, phone number or Health ID." />
        : <div className="space-y-3">{patients.map((p) => (
            <Card key={p.id}><CardContent className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 font-bold text-blue-800">{initialOf(p.fullName)}</span>
                <div><p className="font-semibold text-slate-900">{p.fullName} <span className="text-xs font-medium text-blue-700">{p.healthId}</span></p>
                <p className="text-xs text-slate-500">{p.phone ?? ""}{p.bloodGroup ? ` · ${p.bloodGroup}` : ""}{p.dateOfBirth ? ` · DOB ${formatDate(p.dateOfBirth)}` : ""}</p></div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="soft" onClick={() => viewHistory(p)}>History</Button>
                {user?.role === "RECEPTIONIST" && <Button size="sm" variant="outline" onClick={() => { setEditing(p); setPhone(p.phone ?? ""); }}>Edit phone</Button>}
              </div>
            </CardContent></Card>))}</div>}
    </div>
  );
}

"use client";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { CheckCircle2, FileText, FlaskConical, Plus } from "lucide-react";
import { api } from "@/services/api-client";
import { useRequireRole } from "@/views/dashboard/shared/DashboardShell";
import type { Branch, LabOrder, Patient } from "@/lib/types";
import { formatDate, formatDateTime, formatMoney, humanizeKey, titleCase } from "@/lib/utils";
import { PageHeader, EmptyState } from "@/components/dashboard/page-bits";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/badge";
import { ListSkeleton } from "@/components/ui/skeleton";

const NEXT: Record<string, { status: string; label: string }> = {
  ORDERED: { status: "SAMPLE_COLLECTED", label: "Collect sample" },
  SAMPLE_COLLECTED: { status: "IN_LAB_PROCESSING", label: "Start processing" },
  APPROVED: { status: "DELIVERED", label: "Mark delivered" },
};

export default function LabPage() {
  const { user } = useRequireRole("PATIENT", "DOCTOR", "RECEPTIONIST", "LAB_TECH", "PATHOLOGIST", "ADMIN");
  const [orders, setOrders] = useState<LabOrder[] | null>(null);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ patientQuery: "", patientId: "", branchId: "", testName: "", price: "" });
  const [patients, setPatients] = useState<Patient[]>([]);
  const [reportFor, setReportFor] = useState<LabOrder | null>(null);
  const [reportForm, setReportForm] = useState({ result: "", notes: "", reason: "" });
  const [viewReport, setViewReport] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setError("");
    api<LabOrder[]>(`/api/lab/orders${statusFilter ? `?status=${statusFilter}` : ""}`).then(setOrders)
      .catch((err) => { setOrders([]); setError(err instanceof Error ? err.message : "Could not load lab orders."); });
  }, [statusFilter]);
  useEffect(load, [load]);
  useEffect(() => { api<Branch[]>("/api/branches").then((b) => { setBranches(b); setForm((f) => ({ ...f, branchId: b[0]?.id ?? "" })); }).catch(() => {}); }, []);
  useEffect(() => {
    if (form.patientQuery.trim().length < 2 || form.patientId) return;
    const t = setTimeout(() => api<Patient[]>(`/api/patients/search?q=${encodeURIComponent(form.patientQuery)}`).then(setPatients).catch(() => {}), 350);
    return () => clearTimeout(t);
  }, [form.patientQuery, form.patientId]);

  // Role lists mirror the backend lab routes exactly.
  const canCreate = user && ["RECEPTIONIST", "DOCTOR", "LAB_TECH"].includes(user.role);
  const canAdvance = user && ["LAB_TECH", "PATHOLOGIST"].includes(user.role);
  const canViewReport = user && user.role !== "RECEPTIONIST";
  const canApprove = user && ["PATHOLOGIST", "DOCTOR"].includes(user.role);
  const canReport = user && ["LAB_TECH", "PATHOLOGIST"].includes(user.role);

  async function createOrder() {
    if (!form.patientId || !form.testName.trim()) return toast.error("Patient and test name are required");
    if (!(Number(form.price) > 0)) return toast.error("Price must be greater than ৳0");
    setBusy(true);
    try {
      const o = await api<any>("/api/lab/orders", { method: "POST", body: JSON.stringify({ patientId: form.patientId, branchId: form.branchId, testName: form.testName, price: Number(form.price) }) });
      toast.success(`Lab order created: ${o.trackingId ?? ""}`);
      setShowCreate(false); setForm({ patientQuery: "", patientId: "", branchId: branches[0]?.id ?? "", testName: "", price: "" }); load();
    } catch (err) { toast.error(err instanceof Error ? err.message : "Create failed"); }
    finally { setBusy(false); }
  }
  async function advance(order: LabOrder) {
    const next = NEXT[order.status]; if (!next) return;
    try { await api(`/api/lab/orders/${order.id}/status`, { method: "PATCH", body: JSON.stringify({ status: next.status }) }); toast.success(`Order moved to ${titleCase(next.status)}`); load(); }
    catch (err) { toast.error(err instanceof Error ? err.message : "Status update failed"); }
  }
  async function submitReport() {
    if (!reportFor) return;
    if (!reportForm.result.trim()) return toast.error("Report result is required");
    if (["APPROVED", "DELIVERED"].includes(reportFor.status) && !reportForm.reason.trim())
      return toast.error("A revision reason is required when correcting an approved report");
    let resultData: unknown;
    try { resultData = reportForm.result.trim().startsWith("{") ? JSON.parse(reportForm.result) : { result: reportForm.result }; }
    catch { return toast.error("Result JSON is invalid"); }
    setBusy(true);
    try {
      await api(`/api/lab/orders/${reportFor.id}/report`, { method: "POST", body: JSON.stringify({ resultData, summaryNotes: reportForm.notes, ...(reportForm.reason ? { revisionReason: reportForm.reason } : {}) }) });
      toast.success("Report submitted for pathologist approval");
      setReportFor(null); setReportForm({ result: "", notes: "", reason: "" }); load();
    } catch (err) { toast.error(err instanceof Error ? err.message : "Report submit failed"); }
    finally { setBusy(false); }
  }
  async function approve(order: LabOrder) {
    if (!window.confirm(`Approve the ${order.testName} report for ${order.patientName ?? "this patient"}? The patient will be notified and can view it.`)) return;
    try { await api(`/api/lab/orders/${order.id}/approve`, { method: "POST" }); toast.success("Report approved — patient has been notified"); load(); }
    catch (err) { toast.error(err instanceof Error ? err.message : "Approve failed"); }
  }
  async function view(order: LabOrder) {
    try { const data = await api<any>(`/api/lab/orders/${order.id}/report`); setViewReport({ ...data, order: { ...order, ...data.order, patientName: order.patientName, healthId: order.healthId, branchName: order.branchName } }); }
    catch (err) { toast.error(err instanceof Error ? err.message : "Report is not available yet"); }
  }

  return (
    <div>
      <PageHeader title="Lab reports" description="Sample tracking with a strict approval gate — patients only see approved reports."
        action={<div className="flex gap-2">
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-44">
            <option value="">All statuses</option>
            {["ORDERED", "SAMPLE_COLLECTED", "IN_LAB_PROCESSING", "PENDING_APPROVAL", "APPROVED", "DELIVERED"].map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}
          </Select>
          {canCreate && <Button onClick={() => setShowCreate(!showCreate)}><Plus className="h-4 w-4" /> New order</Button>}
        </div>} />

      {showCreate && canCreate && (
        <Card className="mb-5"><CardHeader><CardTitle>New lab order</CardTitle></CardHeader><CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="relative"><Label>Patient</Label>
            <Input value={form.patientQuery} onChange={(e) => setForm({ ...form, patientQuery: e.target.value, patientId: "" })} placeholder="Search name / phone / Health ID" />
            {patients.length > 0 && !form.patientId && (
              <ul className="absolute z-10 mt-1 w-full divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white shadow-lg">
                {patients.map((p) => <li key={p.id}><button className="flex w-full justify-between px-3 py-2.5 text-left text-sm hover:bg-blue-50"
                  onClick={() => setForm({ ...form, patientId: p.id, patientQuery: `${p.fullName} (${p.healthId})` })}>
                  <span className="font-medium">{p.fullName}</span><span className="text-blue-700">{p.healthId}</span></button></li>)}
              </ul>)}
          </div>
          <div><Label>Branch</Label><Select value={form.branchId} onChange={(e) => setForm({ ...form, branchId: e.target.value })}>
            {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</Select></div>
          <div><Label>Test name</Label><Input value={form.testName} onChange={(e) => setForm({ ...form, testName: e.target.value })} placeholder="e.g. CBC, HbA1c, Lipid Profile" /></div>
          <div><Label>Price (৳)</Label><Input type="number" min="1" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></div>
          <Button disabled={busy} onClick={createOrder}><FlaskConical className="h-4 w-4" /> Create order</Button>
        </CardContent></Card>
      )}

      {reportFor && (
        <Card className="mb-5 border-blue-200"><CardHeader><CardTitle>Submit report — {reportFor.testName} ({reportFor.trackingId})</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div><Label>Result (text or JSON)</Label><Textarea rows={4} value={reportForm.result} onChange={(e) => setReportForm({ ...reportForm, result: e.target.value })} placeholder='e.g. {"hemoglobin": "13.5 g/dL"} or plain text' /></div>
            <div><Label>Summary notes</Label><Textarea rows={2} value={reportForm.notes} onChange={(e) => setReportForm({ ...reportForm, notes: e.target.value })} /></div>
            {["APPROVED", "DELIVERED"].includes(reportFor.status) &&
              <div><Label>Revision reason (required for correction)</Label><Input value={reportForm.reason} onChange={(e) => setReportForm({ ...reportForm, reason: e.target.value })} /></div>}
            <div className="flex gap-2"><Button disabled={busy} onClick={submitReport}>Submit for approval</Button>
            <Button variant="outline" onClick={() => setReportFor(null)}>Cancel</Button></div>
          </CardContent></Card>
      )}

      {viewReport && (() => {
        const order = viewReport.order ?? {};
        const report = viewReport.latestReport ?? viewReport.report ?? {};
        const result = report.resultData ?? {};
        const rows: [string, string][] = typeof result === "object" && result !== null
          ? Object.entries(result).map(([k, v]) => [humanizeKey(k), typeof v === "object" ? Object.entries(v as object).map(([k2, v2]) => `${humanizeKey(k2)}: ${v2}`).join(", ") : String(v)])
          : [["Result", String(result)]];
        return (
        <Card className="mb-5 overflow-hidden border-blue-200">
          <CardHeader className="bg-blue-700 text-white">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <CardTitle className="text-white">{order.testName ?? "Lab report"}</CardTitle>
                <p className="mt-1 text-sm text-blue-100">{order.trackingId ?? ""}{order.branchName ? ` · ${order.branchName}` : ""}</p>
              </div>
              <StatusBadge status={order.status} />
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-5">
            <div className="grid gap-3 text-sm sm:grid-cols-3">
              <p><span className="block text-xs uppercase tracking-wide text-slate-400">Patient</span><span className="font-semibold text-slate-900">{order.patientName ?? "—"}{order.healthId ? ` (${order.healthId})` : ""}</span></p>
              <p><span className="block text-xs uppercase tracking-wide text-slate-400">Ordered</span><span className="font-semibold text-slate-900">{formatDate(order.createdAt)}</span></p>
              <p><span className="block text-xs uppercase tracking-wide text-slate-400">Price</span><span className="font-semibold text-slate-900">{formatMoney(order.price)}</span></p>
            </div>
            <div>
              <h4 className="mb-2 text-sm font-semibold text-slate-900">Test results</h4>
              {rows.length === 0 ? <p className="text-sm text-slate-500">No result values recorded yet.</p> :
              <dl className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                {rows.map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                    <dt className="text-slate-500">{label}</dt>
                    <dd className="text-right font-bold text-slate-900">{value}</dd>
                  </div>))}
              </dl>}
            </div>
            {report.summaryNotes && (
              <div className="rounded-xl bg-blue-50 px-4 py-3 text-sm text-slate-700">
                <span className="font-semibold text-blue-900">Doctor&apos;s note: </span>{report.summaryNotes}
              </div>)}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
              {report.approvedAt
                ? <span className="inline-flex items-center gap-1 font-medium text-emerald-700"><CheckCircle2 className="h-4 w-4" /> Approved on {formatDateTime(report.approvedAt)}</span>
                : <span>Waiting for pathologist approval</span>}
              {report.version > 1 && <span className="rounded-md bg-amber-50 px-2 py-0.5 font-medium text-amber-800">Corrected report · Version {report.version}{report.revisionReason ? ` — ${report.revisionReason}` : ""}</span>}
              {report.version === 1 && <span>Version 1</span>}
            </div>
            <Button variant="outline" onClick={() => setViewReport(null)}>Close</Button>
          </CardContent></Card>);
      })()}

      {orders === null ? <ListSkeleton /> : error ? <EmptyState message={error} onRetry={() => { setOrders(null); load(); }} />
        : orders.length === 0 ? <EmptyState message="No lab orders found." />
        : <div className="space-y-3">{orders.map((o) => (
            <Card key={o.id}><CardContent className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-slate-900">{o.testName} <span className="ml-1 text-xs font-medium text-blue-700">{o.trackingId}</span></p>
                <p className="mt-0.5 text-xs text-slate-500">{o.patientName ?? ""}{o.healthId ? ` · ${o.healthId}` : ""} · {o.branchName} · {formatDate(o.createdAt)} · {formatMoney(o.price)}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={o.status} />
                {canAdvance && NEXT[o.status] && <Button size="sm" variant="soft" onClick={() => advance(o)}>{NEXT[o.status].label}</Button>}
                {canReport && ["IN_LAB_PROCESSING", "PENDING_APPROVAL", "APPROVED", "DELIVERED"].includes(o.status) &&
                  <Button size="sm" variant="outline" onClick={() => setReportFor(o)}><FileText className="h-4 w-4" /> {["APPROVED", "DELIVERED"].includes(o.status) ? "Correct report" : "Submit report"}</Button>}
                {canApprove && o.status === "PENDING_APPROVAL" &&
                  <Button size="sm" onClick={() => approve(o)}><CheckCircle2 className="h-4 w-4" /> Approve</Button>}
                {canViewReport && <Button size="sm" variant="ghost" onClick={() => view(o)}>View report</Button>}
              </div>
            </CardContent></Card>))}</div>}
    </div>
  );
}

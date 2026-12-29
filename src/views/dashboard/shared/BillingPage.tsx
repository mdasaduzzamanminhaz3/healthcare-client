"use client";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Receipt } from "lucide-react";
import { api } from "@/services/api-client";
import { useRequireRole } from "@/views/dashboard/shared/DashboardShell";
import type { Branch, Invoice, Patient } from "@/lib/types";
import { formatDate, formatMoney, titleCase } from "@/lib/utils";
import { PageHeader, EmptyState, StatCard } from "@/components/dashboard/page-bits";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/badge";
import { ListSkeleton } from "@/components/ui/skeleton";

export default function BillingPage() {
  const { user } = useRequireRole("PATIENT", "RECEPTIONIST", "ADMIN");
  const [invoices, setInvoices] = useState<Invoice[] | null>(null);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ patientQuery: "", patientId: "", branchId: "", totalAmount: "" });
  const [patients, setPatients] = useState<Patient[]>([]);
  const [detail, setDetail] = useState<Invoice | null>(null);
  const [tx, setTx] = useState({ type: "PAYMENT", amount: "", paymentMethod: "CASH", notes: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const canManage = user?.role === "RECEPTIONIST";
  const canViewSummary = user && ["RECEPTIONIST", "ADMIN"].includes(user.role);

  const load = useCallback(() => {
    setError("");
    api<Invoice[]>("/api/billing/invoices").then(setInvoices)
      .catch((err) => { setInvoices([]); setError(err instanceof Error ? err.message : "Could not load invoices."); });
    if (canViewSummary) api<any>("/api/billing/summary").then(setSummary).catch(() => {});
  }, [canViewSummary]);
  useEffect(load, [load]);
  useEffect(() => { api<Branch[]>("/api/branches").then((b) => { setBranches(b); setForm((f) => ({ ...f, branchId: b[0]?.id ?? "" })); }).catch(() => {}); }, []);
  useEffect(() => {
    if (form.patientQuery.trim().length < 2 || form.patientId) return;
    const t = setTimeout(() => api<Patient[]>(`/api/patients/search?q=${encodeURIComponent(form.patientQuery)}`).then(setPatients).catch(() => {}), 350);
    return () => clearTimeout(t);
  }, [form.patientQuery, form.patientId]);

  async function createInvoice() {
    if (!form.patientId) return toast.error("Please select a patient first");
    if (!(Number(form.totalAmount) > 0)) return toast.error("Invoice amount must be greater than ৳0");
    setBusy(true);
    try {
      await api("/api/billing/invoices", { method: "POST", body: JSON.stringify({ patientId: form.patientId, branchId: form.branchId, totalAmount: Number(form.totalAmount) }) });
      toast.success("Invoice created"); setShowCreate(false); load();
    } catch (err) { toast.error(err instanceof Error ? err.message : "Create failed"); }
    finally { setBusy(false); }
  }
  async function openDetail(inv: Invoice) {
    try { setDetail(await api<Invoice>(`/api/billing/invoices/${inv.id}`)); }
    catch { setDetail(inv); }
  }
  async function addTransaction() {
    if (!detail) return;
    if (!(Number(tx.amount) > 0)) return toast.error("Amount must be greater than ৳0");
    if ((tx.type === "REFUND" || tx.type === "DISCOUNT")
      && !window.confirm(`Record a ${titleCase(tx.type).toLowerCase()} of ${formatMoney(tx.amount)} for ${detail.patientName ?? "this patient"}? This cannot be edited or deleted.`)) return;
    setBusy(true);
    try {
      const updated = await api<Invoice>(`/api/billing/invoices/${detail.id}/transactions`, {
        method: "POST", body: JSON.stringify({ type: tx.type, amount: Number(tx.amount), paymentMethod: tx.paymentMethod, notes: tx.notes || undefined }),
      });
      toast.success(`${titleCase(tx.type)} of ${formatMoney(tx.amount)} recorded`);
      setTx({ ...tx, amount: "", notes: "" });
      setDetail(updated?.transactions ? updated : await api<Invoice>(`/api/billing/invoices/${detail.id}`));
      load();
    } catch (err) { toast.error(err instanceof Error ? err.message : "Transaction failed"); }
    finally { setBusy(false); }
  }

  const totals = summary?.totals ?? summary;
  return (
    <div>
      <PageHeader title="Billing" description="Append-only ledger — payments, discounts and refunds are never edited or deleted."
        action={canManage ? <Button onClick={() => setShowCreate(!showCreate)}><Plus className="h-4 w-4" /> New invoice</Button> : undefined} />
      {canViewSummary && totals && (
        <div className="mb-5 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <StatCard label="Total billed" value={formatMoney(totals.billedAmount ?? totals.billed ?? totals.totalBilled)} icon={<Receipt className="h-5 w-5" />} />
          <StatCard label="Collected" value={formatMoney(totals.collectedAmount ?? totals.collected ?? totals.totalCollected)} />
          <StatCard label="Discounts" value={formatMoney(totals.discountAmount ?? totals.discount ?? totals.totalDiscount)} />
          <StatCard label="Due" value={formatMoney(totals.dueAmount ?? totals.due ?? totals.totalDue)} />
        </div>
      )}
      {showCreate && canManage && (
        <Card className="mb-5"><CardHeader><CardTitle>New invoice</CardTitle></CardHeader><CardContent className="grid gap-4 sm:grid-cols-2">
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
          <div><Label>Total amount (৳)</Label><Input type="number" min="1" value={form.totalAmount} onChange={(e) => setForm({ ...form, totalAmount: e.target.value })} /></div>
          <div className="flex items-end"><Button disabled={busy} onClick={createInvoice}>Create invoice</Button></div>
        </CardContent></Card>
      )}

      {detail && (
        <Card className="mb-5 border-blue-200"><CardHeader><CardTitle>Invoice — {detail.patientName ?? ""} {detail.healthId ? `(${detail.healthId})` : ""}</CardTitle></CardHeader>
          <CardContent>
            <div className="grid gap-3 text-sm sm:grid-cols-4">
              <p>Total<br /><span className="text-lg font-bold">{formatMoney(detail.totalAmount)}</span></p>
              <p>Paid<br /><span className="text-lg font-bold text-blue-700">{formatMoney(detail.paidAmount)}</span></p>
              <p>Discount<br /><span className="text-lg font-bold">{formatMoney(detail.discountAmount)}</span></p>
              <p>Due<br /><span className="text-lg font-bold text-red-600">{formatMoney(detail.dueAmount)}</span></p>
            </div>
            <ul className="mt-4 divide-y divide-slate-100">
              {(detail.transactions ?? []).map((t) => (
                <li key={t.id} className="flex items-center justify-between py-2.5 text-sm">
                  <span><StatusBadge status={t.type === "PAYMENT" ? "PAID" : t.type === "DISCOUNT" ? "PARTIAL" : "REFUNDED"} />
                    <span className="ml-2 text-slate-600">{titleCase(t.type)}{t.paymentMethod ? ` · ${t.paymentMethod === "BKASH" ? "bKash" : titleCase(t.paymentMethod)}` : ""} · {formatDate(t.createdAt)}{t.notes ? ` · ${t.notes}` : ""}</span></span>
                  <span className="font-semibold">{formatMoney(t.amount)}</span>
                </li>))}
              {(detail.transactions ?? []).length === 0 && <li className="py-3 text-sm text-slate-400">No transactions yet.</li>}
            </ul>
            {canManage && (
              <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-4">
                <Select value={tx.type} onChange={(e) => setTx({ ...tx, type: e.target.value })}>
                  <option value="PAYMENT">Payment</option><option value="DISCOUNT">Discount</option><option value="REFUND">Refund</option>
                </Select>
                <Input type="number" min="1" placeholder="Amount ৳" value={tx.amount} onChange={(e) => setTx({ ...tx, amount: e.target.value })} />
                <Select value={tx.paymentMethod} onChange={(e) => setTx({ ...tx, paymentMethod: e.target.value })}>
                  <option value="CASH">Cash</option><option value="CARD">Card</option><option value="BKASH">bKash</option><option value="NAGAD">Nagad</option>
                </Select>
                <Button disabled={busy} onClick={addTransaction}>Record {tx.type.toLowerCase()}</Button>
              </div>
            )}
            <Button className="mt-3" variant="ghost" size="sm" onClick={() => setDetail(null)}>Close</Button>
          </CardContent></Card>
      )}

      {invoices === null ? <ListSkeleton /> : error ? <EmptyState message={error} onRetry={() => { setInvoices(null); load(); }} />
        : invoices.length === 0 ? <EmptyState message="No invoices found." />
        : <div className="space-y-3">{invoices.map((inv) => (
            <Card key={inv.id}><CardContent className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-slate-900">{inv.patientName ?? "Invoice"} {inv.healthId && <span className="text-xs font-medium text-blue-700">{inv.healthId}</span>}</p>
                <p className="mt-0.5 text-xs text-slate-500">{inv.branchName} · {formatDate(inv.createdAt)}</p>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <span className="text-slate-500">Total <span className="font-semibold text-slate-900">{formatMoney(inv.totalAmount)}</span></span>
                <span className="text-slate-500">Due <span className="font-semibold text-red-600">{formatMoney(inv.dueAmount)}</span></span>
                <StatusBadge status={inv.status} />
                <Button size="sm" variant="outline" onClick={() => openDetail(inv)}>Details</Button>
              </div>
            </CardContent></Card>))}</div>}
    </div>
  );
}

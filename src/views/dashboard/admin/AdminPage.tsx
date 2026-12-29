"use client";
import { useEffect, useState } from "react";
import { Building2, CalendarCheck, FlaskConical, Users } from "lucide-react";
import { api } from "@/services/api-client";
import { useRequireRole } from "@/views/dashboard/shared/DashboardShell";
import { formatDate, formatMoney, titleCase } from "@/lib/utils";
import { PageHeader, StatCard } from "@/components/dashboard/page-bits";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBarChart, StatusPieChart } from "@/components/charts/status-charts";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminPage() {
  useRequireRole("ADMIN");
  const [data, setData] = useState<any>(null);
  const [logs, setLogs] = useState<any[] | null>(null);
  useEffect(() => {
    api<any>("/api/admin/analytics").then(setData).catch(() => setData({}));
    api<any>("/api/audit-logs?limit=20").then((d) => setLogs(Array.isArray(d) ? d : d?.logs ?? [])).catch(() => setLogs([]));
  }, []);
  const billing = data?.billing?.totals ?? data?.billingSummary?.totals ?? data?.billing ?? {};
  return (
    <div>
      <PageHeader title="Admin analytics" description="Operations across all branches, with a full audit trail." />
      {!data ? <div className="stagger grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)}</div> : (
        <>
          <div className="stagger grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <StatCard label="Total patients" value={data.totalPatients ?? "—"} icon={<Users className="h-5 w-5" />} />
            <StatCard label="Appointments today" value={data.appointmentsToday ?? "—"} hint={`${data.totalAppointments ?? 0} total`} icon={<CalendarCheck className="h-5 w-5" />} />
            <StatCard label="Lab pending approval" value={data.labReportsPendingApproval ?? data.pendingApproval ?? "—"} hint={`${data.totalLabOrders ?? 0} lab orders`} icon={<FlaskConical className="h-5 w-5" />} />
            <StatCard label="Branches" value={data.totalBranches ?? "—"} hint={`${data.totalDoctors ?? 0} doctors · ${data.patientsWaitingNow ?? data.waitingNow ?? 0} waiting now`} icon={<Building2 className="h-5 w-5" />} />
          </div>
          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            <Card><CardHeader><CardTitle>Appointments by status</CardTitle></CardHeader><CardContent><StatusBarChart data={data.appointmentsByStatus ?? {}} /></CardContent></Card>
            <Card><CardHeader><CardTitle>Lab orders by status</CardTitle></CardHeader><CardContent><StatusPieChart data={data.labOrdersByStatus ?? {}} /></CardContent></Card>
          </div>
          <Card className="mt-5"><CardHeader><CardTitle>Billing summary</CardTitle></CardHeader><CardContent>
            <div className="grid gap-3 text-sm sm:grid-cols-4">
              <p>Billed<br /><span className="text-lg font-bold">{formatMoney(billing.billedAmount ?? billing.billed ?? billing.totalBilled)}</span></p>
              <p>Collected<br /><span className="text-lg font-bold text-blue-700">{formatMoney(billing.collectedAmount ?? billing.collected ?? billing.totalCollected)}</span></p>
              <p>Discount<br /><span className="text-lg font-bold">{formatMoney(billing.discountAmount ?? billing.discount ?? billing.totalDiscount)}</span></p>
              <p>Due<br /><span className="text-lg font-bold text-red-600">{formatMoney(billing.dueAmount ?? billing.due ?? billing.totalDue)}</span></p>
            </div>
          </CardContent></Card>
        </>
      )}
      <Card className="mt-5"><CardHeader><CardTitle>Audit log (latest 20)</CardTitle></CardHeader><CardContent>
        {logs === null ? <Skeleton className="h-40" /> : logs.length === 0 ? <p className="text-sm text-slate-400">No audit entries.</p> : (
          <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm">
            <thead><tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-400">
              <th className="py-2 pr-3">When</th><th className="py-2 pr-3">Action</th><th className="py-2 pr-3">Entity</th><th className="py-2">By</th></tr></thead>
            <tbody>{logs.map((l) => (
              <tr key={l.id} className="border-b border-slate-50">
                <td className="py-2.5 pr-3 text-slate-500">{formatDate(l.createdAt)}</td>
                <td className="py-2.5 pr-3 font-medium text-slate-800">{titleCase(l.action)}</td>
                <td className="py-2.5 pr-3 text-slate-600">{titleCase(l.entityType)}</td>
                <td className="py-2.5 text-slate-600">{l.userName ?? l.userEmail ?? "System"}</td>
              </tr>))}</tbody>
          </table></div>
        )}
      </CardContent></Card>
    </div>
  );
}

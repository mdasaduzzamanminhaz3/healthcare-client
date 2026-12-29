"use client";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Bell, Check } from "lucide-react";
import { api } from "@/services/api-client";
import { useRequireRole } from "@/views/dashboard/shared/DashboardShell";
import type { NotificationItem } from "@/lib/types";
import { formatDate, cn } from "@/lib/utils";
import { PageHeader, EmptyState } from "@/components/dashboard/page-bits";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ListSkeleton } from "@/components/ui/skeleton";

export default function NotificationsPage() {
  useRequireRole("PATIENT", "DOCTOR", "RECEPTIONIST", "LAB_TECH", "PATHOLOGIST", "ADMIN");
  const [rows, setRows] = useState<NotificationItem[] | null>(null);
  const [unread, setUnread] = useState(0);
  const [error, setError] = useState("");
  const load = useCallback(() => {
    setError("");
    api<any>("/api/notifications").then((d) => { setRows(d?.notifications ?? d ?? []); setUnread(d?.unreadCount ?? 0); })
      .catch((err) => { setRows([]); setError(err instanceof Error ? err.message : "Could not load notifications."); });
  }, []);
  useEffect(load, [load]);
  async function markRead(n: NotificationItem) {
    try { await api(`/api/notifications/${n.id}/read`, { method: "PATCH" }); toast.success("Marked as read"); load(); }
    catch (err) { toast.error(err instanceof Error ? err.message : "Failed"); }
  }
  return (
    <div>
      <PageHeader title="Notifications" description={unread ? `${unread} unread` : "You are all caught up."} />
      {rows === null ? <ListSkeleton /> : error ? <EmptyState message={error} onRetry={() => { setRows(null); load(); }} />
        : rows.length === 0 ? <EmptyState message="No notifications yet." />
        : <div className="space-y-3">{rows.map((n) => (
            <Card key={n.id} className={cn(!n.isRead && "border-blue-300 bg-blue-50/40")}><CardContent className="flex items-start justify-between gap-3">
              <div className="flex gap-3">
                <span className="mt-0.5 rounded-lg bg-white p-2 text-blue-700 shadow-sm"><Bell className="h-4 w-4" /></span>
                <div><p className="text-sm font-semibold text-slate-900">{n.title}</p>
                <p className="mt-0.5 text-sm text-slate-600">{n.message}</p>
                <p className="mt-1 text-xs text-slate-400">{formatDate(n.createdAt)}</p></div>
              </div>
              {!n.isRead && <Button size="sm" variant="outline" onClick={() => markRead(n)}><Check className="h-4 w-4" /> Read</Button>}
            </CardContent></Card>))}</div>}
    </div>
  );
}

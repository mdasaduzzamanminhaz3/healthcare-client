import { Card, CardContent } from "@/components/ui/card";
import { Inbox } from "lucide-react";
import type { ReactNode } from "react";
export function PageHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div><h1 className="text-xl font-bold text-slate-900 sm:text-2xl">{title}</h1>
      {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}</div>
      {action}
    </div>
  );
}
export function StatCard({ label, value, hint, icon }: { label: string; value: ReactNode; hint?: string; icon?: ReactNode }) {
  return (
    <Card><CardContent className="flex items-start justify-between">
      <div><p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}</div>
      {icon && <div className="rounded-lg bg-teal-50 p-2.5 text-teal-700">{icon}</div>}
    </CardContent></Card>
  );
}
export function EmptyState({ message }: { message: string }) {
  return (
    <Card><CardContent className="flex flex-col items-center py-10 text-center">
      <Inbox className="mb-3 h-8 w-8 text-slate-300" />
      <p className="text-sm text-slate-500">{message}</p>
    </CardContent></Card>
  );
}

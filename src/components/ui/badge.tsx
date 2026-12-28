import { cn, titleCase } from "@/lib/utils";
const colors: Record<string, string> = {
  CONFIRMED: "bg-blue-50 text-blue-800 border-blue-200", CHECKED_IN: "bg-sky-50 text-sky-800 border-sky-200",
  IN_PROGRESS: "bg-amber-50 text-amber-800 border-amber-200", COMPLETED: "bg-orange-50 text-orange-800 border-orange-200",
  CANCELLED: "bg-red-50 text-red-700 border-red-200", WAITING: "bg-amber-50 text-amber-800 border-amber-200",
  CALLED: "bg-sky-50 text-sky-800 border-sky-200", IN_CONSULTATION: "bg-violet-50 text-violet-800 border-violet-200",
  SKIPPED: "bg-slate-100 text-slate-600 border-slate-200", DONE: "bg-orange-50 text-orange-800 border-orange-200",
  ORDERED: "bg-slate-100 text-slate-700 border-slate-200", SAMPLE_COLLECTED: "bg-sky-50 text-sky-800 border-sky-200",
  IN_LAB_PROCESSING: "bg-amber-50 text-amber-800 border-amber-200", PENDING_APPROVAL: "bg-orange-50 text-orange-800 border-orange-200",
  APPROVED: "bg-orange-50 text-orange-800 border-orange-200", DELIVERED: "bg-blue-50 text-blue-800 border-blue-200",
  UNPAID: "bg-red-50 text-red-700 border-red-200", PARTIAL: "bg-amber-50 text-amber-800 border-amber-200",
  PAID: "bg-orange-50 text-orange-800 border-orange-200", REFUNDED: "bg-slate-100 text-slate-600 border-slate-200",
};
export function StatusBadge({ status }: { status?: string }) {
  if (!status) return null;
  return <span className={cn("inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium", colors[status] ?? "bg-slate-100 text-slate-700 border-slate-200")}>{titleCase(status)}</span>;
}
export function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700", className)}>{children}</span>;
}

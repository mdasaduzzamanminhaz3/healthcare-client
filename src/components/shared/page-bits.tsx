import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Inbox, RotateCw } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="anim-rise mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-[26px] font-extrabold leading-tight tracking-tight text-[#0b1b33] sm:text-[26px] sm:text-[30px]">{title}</h1>
        {description && <p className="mt-1 text-sm font-medium text-slate-500">{description}</p>}
      </div>
      {action}
    </div>
  );
}

const TONES = {
  blue: "bg-blue-700 shadow-[0_14px_26px_-12px_rgba(29,78,216,.7)]",
  orange: "bg-orange-500 shadow-[0_14px_26px_-12px_rgba(249,115,22,.75)]",
  sky: "bg-sky-600 shadow-[0_14px_26px_-12px_rgba(2,132,199,.7)]",
  emerald: "bg-emerald-600 shadow-[0_14px_26px_-12px_rgba(5,150,105,.7)]",
} as const;

export function StatCard({ label, value, hint, icon, tone = "blue" }: {
  label: string; value: ReactNode; hint?: string; icon?: ReactNode; tone?: keyof typeof TONES;
}) {
  return (
    <Card className="card-lift group relative overflow-hidden">
      <div className="dot-grid absolute -right-5 -top-5 h-20 w-20 rounded-full opacity-60" />
      <CardContent className="relative flex items-start justify-between gap-2 px-4 py-4 sm:gap-3 sm:px-6 sm:py-5">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase leading-snug tracking-[0.04em] [overflow-wrap:anywhere] sm:text-[12px] sm:tracking-[0.06em] text-slate-500 sm:text-[12px]">{label}</p>
          <p className="mt-1.5 font-[family-name:var(--font-display)] text-[26px] sm:text-[30px] font-extrabold leading-none tracking-tight text-[#0b1b33]">{value}</p>
          {hint && <p className="mt-2 text-xs font-semibold text-orange-600">{hint}</p>}
        </div>
        {icon && <div className={cn("flex h-9 w-9 shrink-0 sm:h-11 sm:w-11 items-center justify-center rounded-2xl text-white transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105", TONES[tone])}>{icon}</div>}
      </CardContent>
    </Card>
  );
}

export function EmptyState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="anim-fade flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white/60 px-6 py-12 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-400"><Inbox className="h-7 w-7" /></span>
      <p className="mt-4 max-w-sm text-sm font-medium leading-relaxed text-slate-500">{message}</p>
      {onRetry && (
        <Button size="sm" variant="outline" className="mt-4" onClick={onRetry}>
          <RotateCw className="h-4 w-4" /> Retry
        </Button>
      )}
    </div>
  );
}

import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("h-9 w-9 shrink-0", className)} role="img" aria-label="Niramoy logo">
      <rect width="64" height="64" rx="15" fill="#0f766e" />
      <path d="M27 13h10v14h14v10H37v14H27V37H13V27h14z" fill="#ffffff" opacity="0.22" />
      <polyline points="12,32 22,32 27,20 34,44 39,32 52,32" fill="none" stroke="#ffffff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ href = "/", compact = false }: { href?: string; compact?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-2.5">
      <LogoMark />
      {!compact && (
        <span className="leading-tight">
          <span className="block text-[17px] font-bold tracking-tight text-slate-900">Niramoy</span>
          <span className="block text-[10px] font-semibold uppercase tracking-[0.08em] text-teal-700">Healthcare &amp; Diagnostic Center</span>
        </span>
      )}
    </Link>
  );
}

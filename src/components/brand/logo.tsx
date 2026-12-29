"use client";
import Link from "next/link";
import { useId } from "react";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  const gid = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg viewBox="0 0 64 64" className={cn("h-10 w-10 shrink-0 drop-shadow-[0_6px_14px_rgba(29,78,216,.35)]", className)} role="img" aria-label="Niramoy logo">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="17" fill={`url(#${gid})`} />
      <path d="M27 12h10v15h15v10H37v15H27V37H12V27h15z" fill="#ffffff" opacity="0.2" />
      <polyline points="11,32 21,32 26,19 33,45 38,32 53,32" fill="none" stroke="#ffffff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="53" cy="32" r="3.4" fill="#f97316" stroke="#ffffff" strokeWidth="1.6" />
    </svg>
  );
}

export function Logo({ href = "/", compact = false, light = false }: { href?: string; compact?: boolean; light?: boolean }) {
  return (
    <Link href={href} className="group flex items-center gap-2.5" aria-label="Niramoy home">
      <span className="transition-transform duration-300 group-hover:scale-105 group-active:scale-95"><LogoMark /></span>
      {!compact && (
        <span className="leading-none">
          <span className={cn("block font-[family-name:var(--font-display)] text-[19px] font-extrabold tracking-tight", light ? "text-white" : "text-[#0b1b33]")}>
            Niramoy<span className="text-orange-500">.</span>
          </span>
          <span className={cn("mt-1 block text-[9.5px] font-bold uppercase tracking-[0.14em]", light ? "text-blue-200" : "text-blue-700")}>
            Healthcare &amp; Diagnostic
          </span>
        </span>
      )}
    </Link>
  );
}

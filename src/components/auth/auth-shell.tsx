import Link from "next/link";
import { ArrowLeft, CalendarCheck, FlaskConical, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";

export function AuthShell({ title, sub, children, footer }: { title: string; sub: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="min-h-dvh bg-[#f7faff] lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* brand panel (desktop) */}
      <aside className="relative hidden overflow-hidden bg-[#172554] lg:block">
        <div className="dot-grid-light absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_75%_70%_at_30%_25%,black,transparent)]" />
        <div className="anim-drift absolute -right-24 -top-24 h-80 w-80 rounded-full bg-blue-600/40 blur-3xl" />
        <div className="anim-drift-rev absolute -bottom-28 -left-16 h-80 w-80 rounded-full bg-orange-500/25 blur-3xl" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Logo light />
          <div>
            <h2 className="max-w-md font-[family-name:var(--font-display)] text-[42px] font-extrabold leading-[1.08] tracking-tight text-white">
              Your health, one calm dashboard.
            </h2>
            <svg viewBox="0 0 520 64" className="mt-7 w-full max-w-md" fill="none" aria-hidden>
              <path d="M0 32 H90 L108 14 L126 50 L142 32 H230 L248 8 L268 56 L284 32 H380 L398 16 L414 48 L428 32 H520" stroke="rgba(255,255,255,.18)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              <path className="ecg-line" d="M0 32 H90 L108 14 L126 50 L142 32 H230 L248 8 L268 56 L284 32 H380 L398 16 L414 48 L428 32 H520" stroke="#fb923c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <ul className="mt-8 space-y-4 text-[15px] font-medium text-blue-100">
              {[
                { icon: CalendarCheck, text: "Guaranteed slots with serial numbers — no double-booking" },
                { icon: FlaskConical, text: "Lab reports approved by a pathologist before you see them" },
                { icon: ShieldCheck, text: "Role-based access and a full audit trail on every change" },
              ].map((f) => (
                <li key={f.text} className="flex items-center gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-orange-300"><f.icon className="h-5 w-5" /></span>
                  {f.text}
                </li>
              ))}
            </ul>
          </div>
          <p className="text-[13px] font-medium text-blue-300">Niramoy Healthcare &amp; Diagnostic Center · All demo data is fictional</p>
        </div>
      </aside>

      {/* form side */}
      <main className="relative flex min-h-dvh flex-col px-4 py-5 sm:px-8 lg:justify-center lg:py-12">
        <div className="dot-grid pointer-events-none absolute inset-x-0 top-0 h-56 opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent)] lg:hidden" />
        <div className="relative mx-auto flex w-full max-w-md flex-1 flex-col lg:flex-none">
          <div className="flex items-center justify-between lg:hidden">
            <Link href="/" aria-label="Back to home" className="flex items-center gap-1.5 rounded-full border border-[#e3eaf4] bg-white px-3 py-2 text-[13px] font-bold text-slate-700 active:scale-95">
              <ArrowLeft className="h-4 w-4" /> Home
            </Link>
            <Logo compact />
          </div>
          <div className="anim-rise mt-8 rounded-[26px] border border-[#e3eaf4] bg-white p-6 shadow-[0_30px_60px_-34px_rgba(23,37,84,.45)] sm:p-8 lg:mt-0">
            <div className="hidden lg:block"><Logo /></div>
            <h1 className="mt-2 font-[family-name:var(--font-display)] text-[28px] font-extrabold tracking-tight text-[#0b1b33] lg:mt-7">{title}</h1>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{sub}</p>
            {children}
          </div>
          <p className="mt-5 text-center text-sm text-slate-500">{footer}</p>
        </div>
      </main>
    </div>
  );
}

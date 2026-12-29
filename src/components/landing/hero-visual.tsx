import { CalendarCheck, CheckCircle2, FileCheck2, FlaskConical, Stethoscope, Ticket } from "lucide-react";

/** Animated patient-journey visual: Book -> Serial -> Doctor -> Lab report. Pure SVG/CSS. */
export function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[560px]" aria-hidden>
      {/* soft blobs + rings */}
      <div className="anim-drift absolute -left-10 -top-10 h-56 w-56 rounded-full bg-blue-200/50 blur-3xl" />
      <div className="anim-drift-rev absolute -bottom-12 -right-6 h-64 w-64 rounded-full bg-orange-200/50 blur-3xl" />
      <div className="ring-expand absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-blue-300/50" />
      <div className="ring-expand absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-orange-300/40 [animation-delay:1.3s]" />

      <div className="relative rounded-[28px] border border-[#e3eaf4] bg-white/95 p-5 shadow-[0_36px_70px_-32px_rgba(23,37,84,.45)] backdrop-blur sm:p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-blue-700">Today&apos;s visit</p>
            <p className="font-[family-name:var(--font-display)] text-lg font-extrabold tracking-tight text-[#0b1b33]">Your care journey</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-2.5 py-1 text-[11px] font-bold text-orange-700">
            <span className="pulse-dot h-2 w-2 rounded-full bg-orange-500" /> LIVE QUEUE
          </span>
        </div>

        {/* ECG strip */}
        <svg viewBox="0 0 520 64" className="mt-4 w-full" fill="none">
          <path d="M0 32 H90 L108 14 L126 50 L142 32 H230 L248 8 L268 56 L284 32 H380 L398 16 L414 48 L428 32 H520"
            stroke="#dbeafe" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path className="ecg-line" d="M0 32 H90 L108 14 L126 50 L142 32 H230 L248 8 L268 56 L284 32 H380 L398 16 L414 48 L428 32 H520"
            stroke="#f97316" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

        {/* journey route */}
        <div className="relative mt-2">
          <svg viewBox="0 0 520 120" className="w-full" fill="none">
            <path className="route-dash" d="M52 84 C 140 20, 210 108, 262 58 S 420 18, 468 62"
              stroke="#93c5fd" strokeWidth="3" strokeLinecap="round" />
            <circle r="6" fill="#f97316" stroke="#fff" strokeWidth="2.5">
              <animateMotion dur="5.5s" repeatCount="indefinite"
                path="M52 84 C 140 20, 210 108, 262 58 S 420 18, 468 62" />
            </circle>
          </svg>
          <div className="absolute inset-x-0 top-0 grid grid-cols-4">
            {[
              { icon: CalendarCheck, label: "Booked", sub: "10:15 AM", tone: "bg-blue-700", y: "translate-y-9" },
              { icon: Ticket, label: "Serial 07", sub: "3 ahead", tone: "bg-orange-500", y: "translate-y-1" },
              { icon: Stethoscope, label: "Doctor", sub: "Room 204", tone: "bg-blue-700", y: "translate-y-8" },
              { icon: FileCheck2, label: "Report", sub: "Approved", tone: "bg-emerald-600", y: "translate-y-2" },
            ].map((s) => (
              <div key={s.label} className={`flex flex-col items-center text-center ${s.y}`}>
                <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${s.tone} text-white shadow-[0_12px_22px_-10px_rgba(23,37,84,.6)] ring-4 ring-white`}>
                  <s.icon className="h-5 w-5" />
                </span>
                <span className="mt-2 text-[12px] font-bold leading-none text-[#0b1b33]">{s.label}</span>
                <span className="mt-1 text-[11px] font-medium leading-none text-slate-500">{s.sub}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 grid grid-cols-3 gap-2.5 border-t border-dashed border-slate-200 pt-4 text-center">
          {[
            { v: "07", l: "Your serial" },
            { v: "3", l: "Patients ahead" },
            { v: "~12m", l: "Est. wait" },
          ].map((x) => (
            <div key={x.l} className="rounded-2xl bg-blue-50/80 px-2 py-3">
              <p className="font-[family-name:var(--font-display)] text-xl font-extrabold text-blue-900">{x.v}</p>
              <p className="mt-0.5 text-[11px] font-semibold text-slate-500">{x.l}</p>
            </div>
          ))}
        </div>
      </div>

      {/* floating cards */}
      <div className="anim-float absolute -left-3 top-16 hidden items-center gap-2.5 rounded-2xl border border-[#e3eaf4] bg-white px-3.5 py-3 shadow-[0_20px_40px_-20px_rgba(23,37,84,.45)] sm:flex lg:-left-12">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-orange-600"><FlaskConical className="h-4.5 w-4.5" /></span>
        <span className="leading-tight">
          <span className="block text-[13px] font-bold text-[#0b1b33]">CBC report ready</span>
          <span className="block text-[11px] font-medium text-slate-500">Pathologist approved</span>
        </span>
      </div>
      <div className="anim-float-slow absolute -right-2 bottom-20 hidden items-center gap-2.5 rounded-2xl border border-[#e3eaf4] bg-white px-3.5 py-3 shadow-[0_20px_40px_-20px_rgba(23,37,84,.45)] sm:flex lg:-right-10">
        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
        <span className="leading-tight">
          <span className="block text-[13px] font-bold text-[#0b1b33]">Slot confirmed</span>
          <span className="block text-[11px] font-medium text-slate-500">No double-booking, ever</span>
        </span>
      </div>
    </div>
  );
}

"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight, BellRing, Building2, CalendarCheck, CheckCircle2, ClipboardList, FlaskConical,
  IdCard, MapPin, Phone, Receipt, ShieldCheck, Sparkles, Stethoscope, Ticket, Users,
} from "lucide-react";
import { api } from "@/lib/api";
import type { Branch, Doctor } from "@/lib/types";
import { formatMoney } from "@/lib/utils";
import { SiteHeader } from "@/components/layout/site-header";
import { HeroVisual } from "@/components/landing/hero-visual";
import { Reveal } from "@/components/shared/reveal";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Logo } from "@/components/brand/logo";

const SERVICES = [
  { icon: Stethoscope, title: "Doctor consultation", text: "Real slot availability from each doctor's schedule. Book in seconds, get a serial number instantly.", tone: "bg-blue-700", soft: "bg-blue-50" },
  { icon: FlaskConical, title: "Diagnostic lab", text: "Every sample tracked from collection to a pathologist-approved report. No report, no guesswork.", tone: "bg-orange-500", soft: "bg-orange-50" },
  { icon: Users, title: "Live queue", text: "Watch the current serial and patients ahead of you in real time — arrive when your turn is near.", tone: "bg-sky-600", soft: "bg-sky-50" },
  { icon: Receipt, title: "Clear billing", text: "Partial payments, discounts and refunds in an append-only ledger. Every taka accounted for.", tone: "bg-emerald-600", soft: "bg-emerald-50" },
];

const FEATURES = [
  { icon: CalendarCheck, title: "No double-booking", text: "Slots lock inside a database transaction, backed by a unique index. The time you book is the time you get." },
  { icon: IdCard, title: "One Health ID", text: "A single patient profile works at every branch. No re-registration, no lost history between centers." },
  { icon: ShieldCheck, title: "Approved reports only", text: "Patients see a report only after pathologist approval. Corrections become new versions, never silent edits." },
  { icon: BellRing, title: "Schedule alerts", text: "If your doctor's schedule changes, you're notified before you travel to the branch." },
  { icon: ClipboardList, title: "Full audit trail", text: "Who changed what, when, with old and new values — accountability built into every workflow." },
  { icon: Ticket, title: "Serials that make sense", text: "Check-in, call-next and skip handling keep the chamber moving fairly, in order." },
];

const STEPS = [
  { title: "Book a slot", text: "Pick a doctor and a free time. Your serial is confirmed instantly." },
  { title: "Follow the queue", text: "Check in at reception and watch your serial move live from your phone." },
  { title: "See the doctor", text: "When your serial is called, walk in. Tests are ordered digitally if needed." },
  { title: "Get your report", text: "Track the lab, get notified on approval, and pay any due online at the counter." },
];

function CountUp({ value }: { value: number }) {
  const [shown, setShown] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const io = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / 1100);
        setShown(Math.round(value * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);
  return <span ref={ref}>{shown}</span>;
}

function SectionHead({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <Reveal className="mx-auto max-w-2xl text-center">
      <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-blue-800">
        <Sparkles className="h-3.5 w-3.5 text-orange-500" />{eyebrow}
      </span>
      <h2 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-[#0b1b33] sm:text-4xl">{title}</h2>
      {sub && <p className="mt-3 text-[15px] leading-relaxed text-slate-500">{sub}</p>}
    </Reveal>
  );
}

export default function HomePage() {
  const [branches, setBranches] = useState<Branch[] | null>(null);
  const [doctors, setDoctors] = useState<Doctor[] | null>(null);
  useEffect(() => {
    api<Branch[]>("/api/branches").then(setBranches).catch(() => setBranches([]));
    api<Doctor[]>("/api/doctors").then((d) => setDoctors(d.filter((x) => x.fullName))).catch(() => setDoctors([]));
  }, []);

  const stats = [
    { value: branches?.length ?? 0, suffix: "", label: "Branches connected" },
    { value: doctors?.length ?? 0, suffix: "", label: "Doctors listed" },
    { value: 6, suffix: "", label: "Role-based dashboards" },
    { value: 1, suffix: "", label: "Health ID, everywhere" },
  ];

  return (
    <div className="min-h-screen overflow-x-clip bg-[#f7faff] pb-[calc(76px+env(safe-area-inset-bottom))] md:pb-0">
      <SiteHeader />

      {/* ---------------- HERO ---------------- */}
      <section className="relative overflow-hidden">
        <div className="dot-grid absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_35%,black,transparent)]" />
        <div className="anim-drift absolute -top-32 right-[8%] h-80 w-80 rounded-full bg-blue-300/30 blur-3xl" />
        <div className="anim-drift-rev absolute -left-24 top-40 h-72 w-72 rounded-full bg-orange-200/40 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pb-24 lg:pt-16">
          <div>
            <div className="anim-rise inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-3.5 py-1.5 text-[12px] font-bold text-blue-800 shadow-sm">
              <span className="pulse-dot h-2 w-2 rounded-full bg-orange-500" />
              Multi-branch care, one Health ID
            </div>
            <h1 className="anim-rise mt-5 font-[family-name:var(--font-display)] text-[40px] font-extrabold leading-[1.05] tracking-tight text-[#0b1b33] [animation-delay:90ms] sm:text-6xl">
              Book a doctor.<br />
              Skip the <span className="relative inline-block text-blue-700">waiting room<svg viewBox="0 0 220 12" className="absolute -bottom-1 left-0 w-full" fill="none" aria-hidden><path d="M3 9 C 60 3, 160 3, 217 8" stroke="#f97316" strokeWidth="5" strokeLinecap="round" /></svg></span><br />
              chaos.
            </h1>
            <p className="anim-rise mt-5 max-w-xl text-[16px] leading-relaxed text-slate-600 [animation-delay:180ms] sm:text-lg">
              Guaranteed appointment slots, a live queue you can follow from home, and lab reports
              approved by a pathologist before they reach you — across every Niramoy branch.
            </p>
            <div className="anim-rise mt-8 flex flex-wrap items-center gap-3 [animation-delay:270ms]">
              <Link href="/dashboard/book"><Button size="lg" variant="accent"><CalendarCheck className="h-5 w-5" /> Book appointment</Button></Link>
              <Link href="/#doctors"><Button size="lg" variant="outline"><Stethoscope className="h-5 w-5 text-blue-700" /> Find a doctor</Button></Link>
            </div>
            <ul className="anim-rise mt-8 flex flex-wrap gap-x-5 gap-y-2 text-[13px] font-semibold text-slate-600 [animation-delay:360ms]">
              {["No double-booking", "Live serial tracking", "Approved reports only"].map((t) => (
                <li key={t} className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-600" />{t}</li>
              ))}
            </ul>
          </div>
          <div className="anim-rise [animation-delay:200ms]"><HeroVisual /></div>
        </div>

        {/* stats strip */}
        <div className="relative border-y border-[#e3eaf4] bg-white/80 backdrop-blur">
          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-[#e3eaf4] px-4 sm:px-6 lg:grid-cols-4">
            {stats.map((s, i) => (
              <div key={s.label} className={`px-4 py-6 text-center ${i >= 2 ? "border-t border-[#e3eaf4] lg:border-t-0" : ""}`}>
                <p className="font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-blue-800 sm:text-4xl">
                  {branches === null || doctors === null ? "—" : <CountUp value={s.value} />}{s.suffix}
                </p>
                <p className="mt-1 text-[12px] font-bold uppercase tracking-[0.1em] text-slate-500">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- SERVICES ---------------- */}
      <section id="services" className="relative mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 lg:py-24">
        <SectionHead eyebrow="Services" title="Everything a diagnostic center runs on" sub="One platform for the full patient journey — from booking to report to billing." />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((s, i) => (
            <Reveal key={s.title} delay={i * 90}>
              <article className="card-lift group relative h-full overflow-hidden rounded-[22px] border border-[#e3eaf4] bg-white p-6">
                <div className={`dot-grid absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-70 transition-transform duration-500 group-hover:scale-125`} />
                <span className={`relative flex h-13 w-13 items-center justify-center rounded-2xl ${s.tone} p-3 text-white shadow-[0_14px_26px_-12px_rgba(23,37,84,.55)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110`}>
                  <s.icon className="h-6 w-6" />
                </span>
                <h3 className="relative mt-5 font-[family-name:var(--font-display)] text-lg font-extrabold tracking-tight text-[#0b1b33]">{s.title}</h3>
                <p className="relative mt-2 text-sm leading-relaxed text-slate-500">{s.text}</p>
                <span className={`absolute bottom-0 left-0 h-1 w-0 ${s.tone} transition-all duration-500 group-hover:w-full`} />
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------------- DOCTORS ---------------- */}
      <section id="doctors" className="relative scroll-mt-24 overflow-hidden bg-white py-16 lg:py-24">
        <div className="cross-pattern absolute inset-0 opacity-70 [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHead eyebrow="Our doctors" title="Meet the doctors" sub="Live from our branches — book a slot that is actually free." />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {doctors === null && Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="rounded-[22px] border border-[#e3eaf4] bg-white p-6">
                <Skeleton className="h-14 w-14 rounded-2xl" /><Skeleton className="mt-4 h-5 w-3/5" /><Skeleton className="mt-2 h-4 w-2/5" /><Skeleton className="mt-5 h-10 w-full" />
              </div>
            ))}
            {doctors?.map((d, i) => (
              <Reveal key={d.id} delay={i * 90}>
                <article className="card-lift group h-full rounded-[22px] border border-[#e3eaf4] bg-white p-6">
                  <div className="flex items-start justify-between">
                    <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-700 font-[family-name:var(--font-display)] text-xl font-extrabold text-white shadow-[0_14px_26px_-12px_rgba(29,78,216,.7)]">
                      {(d.fullName ?? "D").replace(/^Dr\.?\s*/i, "").charAt(0)}
                      <span className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500" />
                    </span>
                    {d.consultationFee && (
                      <span className="rounded-full bg-orange-50 px-3 py-1 text-[13px] font-extrabold text-orange-700">{formatMoney(d.consultationFee)}</span>
                    )}
                  </div>
                  <h3 className="mt-4 font-[family-name:var(--font-display)] text-lg font-extrabold tracking-tight text-[#0b1b33]">{d.fullName}</h3>
                  <p className="mt-0.5 text-sm font-semibold text-blue-700">{d.specialization ?? "General physician"}</p>
                  {d.branchName && <p className="mt-2 flex items-center gap-1.5 text-[13px] font-medium text-slate-500"><MapPin className="h-4 w-4 text-orange-500" />{d.branchName}</p>}
                  <Link href="/dashboard/book" className="mt-5 block">
                    <Button className="w-full" variant="soft">Book a slot <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Button>
                  </Link>
                </article>
              </Reveal>
            ))}
            {doctors !== null && doctors.length === 0 && (
              <p className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">Doctor list is loading from the server — please check back in a moment.</p>
            )}
          </div>
        </div>
      </section>

      {/* ---------------- HOW IT WORKS ---------------- */}
      <section id="how" className="relative mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 lg:py-24">
        <SectionHead eyebrow="How it works" title="From booking to report in four steps" sub="The same journey our live queue and lab workflow run every day." />
        <div className="relative mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          <svg viewBox="0 0 1200 60" preserveAspectRatio="none" className="absolute left-0 top-7 hidden h-14 w-full lg:block" fill="none" aria-hidden>
            <path className="route-dash" d="M60 42 C 300 4, 480 56, 620 30 S 1020 8, 1140 36" stroke="#93c5fd" strokeWidth="3" strokeLinecap="round" />
            <circle r="5.5" fill="#f97316" stroke="#fff" strokeWidth="2.5">
              <animateMotion dur="6s" repeatCount="indefinite" path="M60 42 C 300 4, 480 56, 620 30 S 1020 8, 1140 36" />
            </circle>
          </svg>
          {STEPS.map((s, i) => (
            <Reveal key={s.title} delay={i * 140} className="relative">
              <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
                <span className={`relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl font-[family-name:var(--font-display)] text-lg font-extrabold text-white ring-8 ring-[#f7faff] ${i === 1 ? "bg-orange-500" : "bg-blue-700"} shadow-[0_16px_30px_-14px_rgba(23,37,84,.6)]`}>
                  {i + 1}
                </span>
                <h3 className="mt-5 font-[family-name:var(--font-display)] text-lg font-extrabold tracking-tight text-[#0b1b33]">{s.title}</h3>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-slate-500">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={(i % 3) * 90}>
              <article className="card-lift flex h-full gap-4 rounded-[22px] border border-[#e3eaf4] bg-white p-6">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><f.icon className="h-5 w-5" /></span>
                <div>
                  <h3 className="font-[family-name:var(--font-display)] text-[15px] font-extrabold tracking-tight text-[#0b1b33]">{f.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{f.text}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------------- BRANCHES + CTA ---------------- */}
      <section id="branches" className="relative scroll-mt-24 overflow-hidden bg-[#172554] py-16 lg:py-24">
        <div className="dot-grid-light absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_70%_80%_at_50%_20%,black,transparent)]" />
        <div className="anim-drift absolute -right-24 -top-24 h-80 w-80 rounded-full bg-blue-600/40 blur-3xl" />
        <div className="anim-drift-rev absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-orange-500/25 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-blue-100">
              <Building2 className="h-3.5 w-3.5 text-orange-400" /> Our branches
            </span>
            <h2 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-white sm:text-4xl">One Health ID. Every branch.</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-blue-200">Register once and your appointments, reports and billing follow you to any Niramoy center.</p>
          </Reveal>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {branches === null && Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-40 rounded-[22px] opacity-30" />)}
            {branches?.map((b, i) => (
              <Reveal key={b.id} delay={i * 100}>
                <article className="group h-full rounded-[22px] border border-white/15 bg-white/[0.07] p-6 backdrop-blur-sm transition-[transform,background-color] duration-300 hover:-translate-y-1 hover:bg-white/[0.12]">
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500 text-white shadow-[0_14px_26px_-12px_rgba(249,115,22,.8)]"><Building2 className="h-5 w-5" /></span>
                    <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-extrabold tracking-wider text-blue-100">{b.code}</span>
                  </div>
                  <h3 className="mt-4 font-[family-name:var(--font-display)] text-lg font-extrabold tracking-tight text-white">{b.name}</h3>
                  {b.address && <p className="mt-2 flex items-start gap-1.5 text-sm text-blue-200"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />{b.address}</p>}
                  {b.phone && <p className="mt-1.5 flex items-center gap-1.5 text-sm text-blue-200"><Phone className="h-4 w-4 shrink-0 text-orange-400" />{b.phone}</p>}
                </article>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-14">
            <div className="relative overflow-hidden rounded-[26px] bg-white p-7 sm:p-10">
              <div className="dot-grid absolute inset-y-0 right-0 w-1/2 opacity-60 [mask-image:linear-gradient(to_left,black,transparent)]" />
              <div className="relative flex flex-wrap items-center justify-between gap-6">
                <div className="max-w-xl">
                  <h3 className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-tight text-[#0b1b33] sm:text-3xl">Your next visit can be this calm.</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-slate-500">Create a free account, book a guaranteed slot, and follow your serial live.</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link href="/register"><Button size="lg" variant="accent">Create account <ArrowRight className="h-5 w-5" /></Button></Link>
                  <Link href="/login"><Button size="lg" variant="outline">Sign in</Button></Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------- FOOTER ---------------- */}
      <footer className="bg-[#0b1b33] pb-10 pt-14 text-slate-300">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo light />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              Multi-branch healthcare &amp; diagnostic platform — appointments, live queues, lab reports and billing with one Health ID.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 text-[12px] font-semibold text-blue-200">
              <span className="pulse-dot h-2 w-2 rounded-full bg-emerald-400" /> All demo data is fictional
            </p>
          </div>
          {[
            { h: "Patients", links: [["Book appointment", "/dashboard/book"], ["Live queue", "/dashboard/queue"], ["Lab reports", "/dashboard/lab"], ["Billing", "/dashboard/billing"]] },
            { h: "Center", links: [["Our doctors", "/#doctors"], ["Services", "/#services"], ["Branches", "/#branches"], ["How it works", "/#how"]] },
            { h: "Account", links: [["Sign in", "/login"], ["Create account", "/register"], ["Dashboard", "/dashboard"], ["Notifications", "/dashboard/notifications"]] },
          ].map((col) => (
            <nav key={col.h} aria-label={col.h}>
              <h4 className="font-[family-name:var(--font-display)] text-sm font-extrabold uppercase tracking-[0.12em] text-white">{col.h}</h4>
              <ul className="mt-4 space-y-2.5 text-sm font-medium">
                {col.links.map(([label, href]) => (
                  <li key={label}><Link href={href} className="transition-colors hover:text-orange-400">{label}</Link></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mx-auto mt-12 flex max-w-7xl flex-wrap items-center justify-between gap-3 border-t border-white/10 px-4 pt-6 text-[13px] text-slate-500 sm:px-6">
          <p>© {new Date().getFullYear()} Niramoy Healthcare &amp; Diagnostic Center</p>
          <p>Book · Queue · Report · Bill — one Health ID</p>
        </div>
      </footer>
    </div>
  );
}

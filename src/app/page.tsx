"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarCheck, FlaskConical, MapPin, Phone, Receipt, Stethoscope, Users, BellRing, IdCard } from "lucide-react";
import { api } from "@/lib/api";
import type { Branch, Doctor } from "@/lib/types";
import { formatMoney } from "@/lib/utils";
import { SiteHeader } from "@/components/layout/site-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

const features = [
  { icon: CalendarCheck, title: "No double-booking", text: "Slots are locked in a transaction, so the time you book is the time you get — with a serial number." },
  { icon: Users, title: "Live queue", text: "See the current serial and how many patients are ahead of you, updated in real time." },
  { icon: FlaskConical, title: "Tracked lab reports", text: "Follow your sample from collection to pathologist approval, and get notified when the report is ready." },
  { icon: IdCard, title: "One Health ID", text: "A single patient profile works at every branch. No re-registration, no lost history." },
  { icon: Receipt, title: "Clear billing", text: "Partial payments, discounts and refunds recorded in an append-only ledger you can review anytime." },
  { icon: BellRing, title: "Schedule alerts", text: "If your doctor's schedule changes, you are notified before you travel to the branch." },
];

export default function HomePage() {
  const [branches, setBranches] = useState<Branch[] | null>(null);
  const [doctors, setDoctors] = useState<Doctor[] | null>(null);
  useEffect(() => {
    api<Branch[]>("/api/branches").then(setBranches).catch(() => setBranches([]));
    api<Doctor[]>("/api/doctors").then((d) => setDoctors(d.filter((x) => x.fullName))).catch(() => setDoctors([]));
  }, []);
  return (
    <div className="min-h-screen bg-white">
      <SiteHeader />
      <section className="border-b border-slate-100 bg-blue-50/60">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <Badge className="border-blue-200 bg-white text-blue-800">Multi-branch care, one Health ID</Badge>
          <h1 className="mt-4 max-w-2xl text-3xl font-bold leading-tight text-slate-900 sm:text-5xl">
            Book a doctor, follow your queue, get your report — without the waiting-room chaos.
          </h1>
          <p className="mt-4 max-w-xl text-base text-slate-600">
            Appointments with guaranteed slots, a live queue you can watch from home, and lab reports
            approved by a pathologist before they reach you.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/dashboard/book"><Button size="lg"><CalendarCheck className="h-5 w-5" /> Book appointment</Button></Link>
            <Link href="/#doctors"><Button size="lg" variant="outline"><Stethoscope className="h-5 w-5" /> Find a doctor</Button></Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <Card key={f.title}><CardContent>
              <div className="mb-3 inline-flex rounded-lg bg-blue-50 p-2.5 text-blue-700"><f.icon className="h-5 w-5" /></div>
              <h3 className="font-semibold text-slate-900">{f.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-500">{f.text}</p>
            </CardContent></Card>
          ))}
        </div>
      </section>

      <section id="doctors" className="border-y border-slate-100 bg-slate-50/60">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <h2 className="text-2xl font-bold text-slate-900">Our doctors</h2>
          <p className="mt-1 text-sm text-slate-500">Choose a doctor and pick a real available slot.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {doctors === null && Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-36" />)}
            {doctors?.map((d) => (
              <Card key={d.id}><CardContent>
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-700 text-base font-bold text-white">{(d.fullName ?? "D").replace("Dr. ", "").charAt(0)}</span>
                  <div><p className="font-semibold text-slate-900">{d.fullName}</p>
                  <p className="text-sm text-blue-700">{d.specialization}</p></div>
                </div>
                <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
                  <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{d.branchName}</span>
                  <span className="font-semibold text-slate-800">{formatMoney(d.consultationFee)}</span>
                </div>
                <Link href={`/dashboard/book?doctorId=${d.id}`}><Button className="mt-4 w-full" variant="soft">Book appointment</Button></Link>
              </CardContent></Card>
            ))}
          </div>
        </div>
      </section>

      <section id="branches" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h2 className="text-2xl font-bold text-slate-900">Branches</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {branches === null && Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-28" />)}
          {branches?.map((b) => (
            <Card key={b.id}><CardContent>
              <div className="flex items-center justify-between"><h3 className="font-semibold text-slate-900">{b.name}</h3><Badge>{b.code}</Badge></div>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500"><MapPin className="h-4 w-4" />{b.address}</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500"><Phone className="h-4 w-4" />{b.phone}</p>
            </CardContent></Card>
          ))}
        </div>
      </section>

      <section id="how" className="border-t border-slate-100 bg-blue-50/60">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <h2 className="text-2xl font-bold text-slate-900">How it works</h2>
          <ol className="mt-6 grid gap-4 sm:grid-cols-3">
            {["Create your account and get one Health ID for every branch.", "Pick a doctor, choose an available slot, and receive your serial number.", "Watch the live queue, visit at your turn, and get lab reports after pathologist approval."].map((step, i) => (
              <li key={step} className="rounded-xl border border-blue-100 bg-white p-5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-700 text-sm font-bold text-white">{i + 1}</span>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{step}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <footer className="border-t border-slate-200">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-slate-500 sm:px-6">
          <p>Niramoy Healthcare & Diagnostic Center — all demo data is fictional.</p>
          <Link href="/login" className="font-medium text-blue-700 hover:underline">Staff & patient sign in</Link>
        </div>
      </footer>
    </div>
  );
}

"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/button";
import { dashboardHome, ROLE_SLUGS } from "@/lib/utils";
import { Input, Label } from "@/components/ui/input";

const demoAccounts = [
  { label: "Admin", email: "admin@demo.health" },
  { label: "Reception", email: "reception@demo.health" },
  { label: "Doctor", email: "doctor@demo.health" },
  { label: "Lab Tech", email: "labtech@demo.health" },
  { label: "Pathologist", email: "pathologist@demo.health" },
  { label: "Patient", email: "patient@demo.health" },
];

function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e?: React.FormEvent, demoEmail?: string) {
    e?.preventDefault();
    setBusy(true);
    try {
      const user = await login(demoEmail ?? email, demoEmail ? "Demo@1234" : password);
      toast.success(`Welcome back, ${user.name || user.email || "there"}`);
      const next = params.get("next");
      // Only honour ?next= when it belongs to this user's role dashboard,
      // otherwise a previous role's page can leak into this session.
      const ownNext = next && next.startsWith(`/dashboard/${ROLE_SLUGS[user.role as keyof typeof ROLE_SLUGS]}`);
      router.push(ownNext ? next : dashboardHome(user.role));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sign in failed. The server may be waking up — try again in a few seconds.");
    } finally { setBusy(false); }
  }

  return (
    <AuthShell title="Welcome back" sub="Patients and staff use the same sign in. Your dashboard opens by role."
      footer={<>New patient? <Link href="/register" className="font-bold text-blue-700 hover:underline">Create an account</Link></>}>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <div><Label>Email</Label><Input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></div>
        <div><Label>Password</Label><Input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" /></div>
        <Button type="submit" size="lg" className="w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</Button>
      </form>
      <div className="mt-7">
        <div className="flex items-center gap-3 text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
          <span className="h-px flex-1 bg-slate-200" />Demo accounts · one click<span className="h-px flex-1 bg-slate-200" />
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {demoAccounts.map((a) => (
            <button key={a.email} disabled={busy} onClick={() => submit(undefined, a.email)}
              className="rounded-xl border border-[#e3eaf4] bg-[#f7faff] px-2 py-2.5 text-[13px] font-bold text-slate-700 transition-[background-color,color,transform] hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800 active:scale-95 disabled:opacity-50">
              {a.label}
            </button>
          ))}
        </div>
        <p className="mt-3 text-center text-xs font-medium text-slate-400">Demo password for all roles: Demo@1234</p>
      </div>
    </AuthShell>
  );
}
export default function LoginPage() { return <Suspense><LoginForm /></Suspense>; }

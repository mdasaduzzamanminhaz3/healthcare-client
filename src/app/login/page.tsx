"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { Logo } from "@/components/layout/site-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
      toast.success(`Welcome back, ${user.name}`);
      router.push(params.get("next") ?? "/dashboard");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sign in failed. The server may be waking up — try again in a few seconds.");
    } finally { setBusy(false); }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-teal-50/50 px-4 py-10">
      <Logo />
      <Card className="mt-6 w-full max-w-md"><CardContent className="py-6">
        <h1 className="text-xl font-bold text-slate-900">Sign in</h1>
        <p className="mt-1 text-sm text-slate-500">Patients and staff use the same sign in. Your dashboard opens by role.</p>
        <form onSubmit={submit} className="mt-5 space-y-4">
          <div><Label>Email</Label><Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></div>
          <div><Label>Password</Label><Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" /></div>
          <Button type="submit" className="w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</Button>
        </form>
        <div className="mt-6 border-t border-slate-100 pt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Demo accounts — one click sign in</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {demoAccounts.map((a) => (
              <Button key={a.email} variant="outline" size="sm" disabled={busy} onClick={() => submit(undefined, a.email)}>{a.label}</Button>
            ))}
          </div>
        </div>
        <p className="mt-5 text-center text-sm text-slate-500">New patient? <Link href="/register" className="font-medium text-teal-700 hover:underline">Create an account</Link></p>
      </CardContent></Card>
    </div>
  );
}
export default function LoginPage() { return <Suspense><LoginForm /></Suspense>; }

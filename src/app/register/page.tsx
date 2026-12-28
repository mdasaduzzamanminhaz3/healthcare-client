"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { Logo } from "@/components/layout/site-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    try {
      const user = await register(form.name, form.email, form.password);
      toast.success(`Account created. Welcome, ${user.name}`);
      router.push("/dashboard");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Registration failed");
    } finally { setBusy(false); }
  }
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-teal-50/50 px-4 py-10">
      <Logo />
      <Card className="mt-6 w-full max-w-md"><CardContent className="py-6">
        <h1 className="text-xl font-bold text-slate-900">Create patient account</h1>
        <p className="mt-1 text-sm text-slate-500">One account works at every branch.</p>
        <form onSubmit={submit} className="mt-5 space-y-4">
          <div><Label>Full name</Label><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div><Label>Email</Label><Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div><Label>Password</Label><Input type="password" required minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="At least 8 characters" /></div>
          <Button type="submit" className="w-full" disabled={busy}>{busy ? "Creating account…" : "Create account"}</Button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-500">Already have an account? <Link href="/login" className="font-medium text-teal-700 hover:underline">Sign in</Link></p>
      </CardContent></Card>
    </div>
  );
}

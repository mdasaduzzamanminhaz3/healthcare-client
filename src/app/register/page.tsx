"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { dashboardHome } from "@/lib/utils";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    try {
      const user = await register(form.name, form.email, form.password);
      toast.success(`Account created. Welcome, ${user.name || user.email || "there"}`);
      router.push(dashboardHome(user.role));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Registration failed");
    } finally { setBusy(false); }
  }
  return (
    <AuthShell title="Create patient account" sub="One account and one Health ID work at every Niramoy branch."
      footer={<>Already have an account? <Link href="/login" className="font-bold text-blue-700 hover:underline">Sign in</Link></>}>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <div><Label>Full name</Label><Input required autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your full name" /></div>
        <div><Label>Email</Label><Input type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></div>
        <div><Label>Password</Label><Input type="password" required minLength={8} autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="At least 8 characters" /></div>
        <Button type="submit" size="lg" variant="accent" className="w-full" disabled={busy}>{busy ? "Creating account…" : "Create account"}</Button>
      </form>
    </AuthShell>
  );
}

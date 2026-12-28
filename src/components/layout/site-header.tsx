"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HeartPulse, LayoutDashboard, LogOut } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-700 text-white"><HeartPulse className="h-5 w-5" /></span>
      <span className="leading-tight">
        <span className="block text-[15px] font-bold text-slate-900">Healthcare</span>
        <span className="block text-[11px] font-medium tracking-wide text-teal-700">& DIAGNOSTIC CENTER</span>
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const { user, logout } = useAuth();
  const router = useRouter();
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
          <Link href="/#doctors" className="hover:text-teal-700">Doctors</Link>
          <Link href="/#branches" className="hover:text-teal-700">Branches</Link>
          <Link href="/#how" className="hover:text-teal-700">How it works</Link>
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Button variant="soft" size="sm" onClick={() => router.push("/dashboard")}><LayoutDashboard className="h-4 w-4" /> Dashboard</Button>
              <Button variant="ghost" size="sm" onClick={() => { logout(); router.push("/"); }}><LogOut className="h-4 w-4" /></Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => router.push("/login")}>Sign in</Button>
              <Button size="sm" onClick={() => router.push("/register")}>Create account</Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

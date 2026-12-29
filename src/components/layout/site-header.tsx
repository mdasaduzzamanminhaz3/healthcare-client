"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Bell, Building2, CalendarPlus, ChevronDown, FlaskConical, Home, LayoutDashboard,
  LogIn, LogOut, Receipt, Stethoscope, UserPlus,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn, dashboardHome, dashboardPath, initialOf, titleCase } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/logo";
import { MobileTabBar, type TabItem } from "./mobile-tab-bar";

const LINKS = [
  { href: "/#services", label: "Services" },
  { href: "/#doctors", label: "Doctors" },
  { href: "/#how", label: "How it works" },
  { href: "/#branches", label: "Branches" },
];

export function SiteHeader() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const signOut = () => { logout(); router.push("/"); };

  const tabs: TabItem[] = user
    ? [
        { href: "/", label: "Home", icon: Home },
        { href: dashboardPath(user.role, ["LAB_TECH", "PATHOLOGIST"].includes(user.role) ? "patients" : "appointments"), label: ["LAB_TECH", "PATHOLOGIST"].includes(user.role) ? "Patients" : "Visits", icon: Stethoscope },
        user.role === "ADMIN"
          ? { href: dashboardPath(user.role, "analytics"), label: "Analytics", icon: CalendarPlus, center: true }
          : ["DOCTOR", "LAB_TECH", "PATHOLOGIST"].includes(user.role)
            ? { href: dashboardPath(user.role, "lab"), label: "Lab", icon: CalendarPlus, center: true }
            : { href: dashboardPath(user.role, "book"), label: "Book", icon: CalendarPlus, center: true },
        { href: dashboardPath(user.role, "lab"), label: "Reports", icon: FlaskConical },
      ]
    : [
        { href: "/", label: "Home", icon: Home },
        { href: "/#doctors", label: "Doctors", icon: Stethoscope },
        { href: "/login", label: "Book", icon: CalendarPlus, center: true },
        { href: "/#branches", label: "Branches", icon: Building2 },
      ];
  const more: TabItem[] = user
    ? [
        { href: dashboardHome(user.role), label: "Dashboard", icon: LayoutDashboard },
        { href: dashboardPath(user.role, ["PATIENT", "RECEPTIONIST", "ADMIN"].includes(user.role) ? "billing" : "lab"), label: ["PATIENT", "RECEPTIONIST", "ADMIN"].includes(user.role) ? "Billing" : "Lab reports", icon: Receipt },
        { href: dashboardPath(user.role, "notifications"), label: "Notifications", icon: Bell },
        { href: "/#doctors", label: "Our doctors", icon: Stethoscope },
        { href: "/#branches", label: "Branches", icon: Building2 },
      ]
    : [
        { href: "/login", label: "Sign in", icon: LogIn },
        { href: "/register", label: "Create account", icon: UserPlus },
        { href: "/#services", label: "Services", icon: FlaskConical },
        { href: "/#how", label: "How it works", icon: LayoutDashboard },
      ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#e3eaf4]/80 bg-white">
        <div className="mx-auto flex h-[64px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <Logo />
          <nav className="hidden items-center gap-1 text-sm font-semibold text-slate-600 lg:flex">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="rounded-full px-3.5 py-2 transition-colors hover:bg-blue-50 hover:text-blue-800">{l.label}</Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            {user ? (
              <div className="relative" ref={menuRef}>
                <button onClick={() => setOpen((v) => !v)} aria-haspopup="menu" aria-expanded={open}
                  className="flex items-center gap-2.5 rounded-full border border-[#e3eaf4] bg-white py-1.5 pl-1.5 pr-3 transition-shadow hover:shadow-[0_8px_20px_-10px_rgba(23,37,84,.35)]">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-700 text-sm font-extrabold text-white">{initialOf(user.name, user.email)}</span>
                  <span className="hidden max-w-[130px] truncate text-sm font-bold text-[#0b1b33] sm:block">{user.name || user.email}</span>
                  <ChevronDown className={cn("h-4 w-4 text-slate-400 transition-transform duration-200", open && "rotate-180")} />
                </button>
                {open && (
                  <div role="menu" className="anim-fade absolute right-0 top-[calc(100%+10px)] w-64 overflow-hidden rounded-2xl border border-[#e3eaf4] bg-white shadow-[0_24px_48px_-20px_rgba(23,37,84,.4)]">
                    <div className="border-b border-slate-100 bg-blue-50/60 px-4 py-3.5">
                      <p className="truncate text-sm font-bold text-[#0b1b33]">{user.name || user.email}</p>
                      <p className="truncate text-xs font-normal text-slate-500">{user.email}</p>
                      <span className="mt-2 inline-flex rounded-full bg-blue-700 px-2 py-0.5 text-[11px] font-bold text-white">{titleCase(user.role)}</span>
                    </div>
                    <Link href={dashboardHome(user.role)} onClick={() => setOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-800">
                      <LayoutDashboard className="h-4.5 w-4.5 text-blue-700" /> Dashboard
                    </Link>
                    <Link href={dashboardPath(user.role, "notifications")} onClick={() => setOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-800">
                      <Bell className="h-4.5 w-4.5 text-blue-700" /> Notifications
                    </Link>
                    <button onClick={signOut} className="flex w-full items-center gap-3 border-t border-slate-100 px-4 py-3 text-left text-sm font-semibold text-red-600 hover:bg-red-50">
                      <LogOut className="h-4.5 w-4.5" /> Log out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Button variant="ghost" size="sm" className="hidden sm:inline-flex" onClick={() => router.push("/login")}>Sign in</Button>
                <Button variant="accent" size="sm" className="hidden sm:inline-flex" onClick={() => router.push("/register")}>Create account</Button>
                <Button variant="accent" size="sm" className="sm:hidden" onClick={() => router.push("/login")}>Sign in</Button>
              </>
            )}
          </div>
        </div>
      </header>
      <MobileTabBar tabs={tabs} more={more} userName={user?.name} userMeta={user ? `${user.email} · ${titleCase(user.role)}` : undefined} onLogout={user ? signOut : undefined} />
    </>
  );
}

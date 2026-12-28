"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import {
  BarChart3, Bell, CalendarCheck, CalendarPlus, FlaskConical, Home, LayoutDashboard,
  LogOut, Receipt, ShieldCheck, Users, type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import type { Role } from "@/lib/types";
import { cn, titleCase } from "@/lib/utils";
import { Logo } from "@/components/brand/logo";
import { Skeleton } from "@/components/ui/skeleton";

export interface NavItem { href: string; label: string; icon: LucideIcon; roles: Role[] }
export const NAV: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, roles: ["PATIENT", "DOCTOR", "RECEPTIONIST", "LAB_TECH", "PATHOLOGIST", "ADMIN"] },
  { href: "/dashboard/book", label: "Book appointment", icon: CalendarPlus, roles: ["PATIENT", "RECEPTIONIST", "ADMIN"] },
  { href: "/dashboard/appointments", label: "Appointments", icon: CalendarCheck, roles: ["PATIENT", "DOCTOR", "RECEPTIONIST", "ADMIN"] },
  { href: "/dashboard/queue", label: "Live queue", icon: Users, roles: ["PATIENT", "DOCTOR", "RECEPTIONIST", "ADMIN"] },
  { href: "/dashboard/lab", label: "Lab reports", icon: FlaskConical, roles: ["PATIENT", "DOCTOR", "RECEPTIONIST", "LAB_TECH", "PATHOLOGIST", "ADMIN"] },
  { href: "/dashboard/billing", label: "Billing", icon: Receipt, roles: ["PATIENT", "RECEPTIONIST", "ADMIN"] },
  { href: "/dashboard/patients", label: "Patients", icon: Users, roles: ["DOCTOR", "RECEPTIONIST", "LAB_TECH", "PATHOLOGIST", "ADMIN"] },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell, roles: ["PATIENT", "DOCTOR", "RECEPTIONIST", "LAB_TECH", "PATHOLOGIST", "ADMIN"] },
  { href: "/dashboard/admin", label: "Admin analytics", icon: BarChart3, roles: ["ADMIN"] },
];

export function useRequireRole(...roles: Role[]) {
  const { user, loading } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (loading) return;
    if (!user) router.replace("/login?next=" + encodeURIComponent(window.location.pathname));
    else if (roles.length && !roles.includes(user.role)) router.replace("/dashboard");
  }, [user, loading, router]); // eslint-disable-line react-hooks/exhaustive-deps
  return { user, loading };
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  useEffect(() => {
    if (!loading && !user) router.replace("/login?next=" + encodeURIComponent(pathname));
  }, [user, loading, pathname, router]);

  if (loading || !user) {
    return <div className="mx-auto max-w-5xl space-y-4 p-6"><Skeleton className="h-10 w-56" /><Skeleton className="h-64 w-full" /></div>;
  }
  const items = NAV.filter((i) => i.roles.includes(user.role));
  const isActive = (href: string) => href === "/dashboard" ? pathname === href : pathname.startsWith(href);
  const mobileItems = items.slice(0, 5);

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="border-b border-slate-100 px-5 py-4"><Logo href="/dashboard" /></div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {items.map((item) => (
            <Link key={item.href} href={item.href}
              className={cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium",
                isActive(item.href) ? "bg-teal-700 text-white" : "text-slate-600 hover:bg-teal-50 hover:text-teal-800")}>
              <item.icon className="h-5 w-5" />{item.label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-slate-100 p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-50 font-bold text-teal-800">{user.name.charAt(0)}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
              <p className="flex items-center gap-1 text-xs text-slate-500"><ShieldCheck className="h-3.5 w-3.5 text-teal-600" />{titleCase(user.role)}</p>
            </div>
            <button aria-label="Sign out" onClick={() => { logout(); router.push("/"); }} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><LogOut className="h-5 w-5" /></button>
          </div>
        </div>
      </aside>

      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
        <Logo href="/dashboard" />
        <button aria-label="Sign out" onClick={() => { logout(); router.push("/"); }} className="rounded-lg p-2 text-slate-500"><LogOut className="h-5 w-5" /></button>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-28 pt-5 sm:px-6 lg:ml-64 lg:pb-10 lg:pt-8">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        <div className="grid" style={{ gridTemplateColumns: `repeat(${mobileItems.length}, 1fr)` }}>
          {mobileItems.map((item) => (
            <Link key={item.href} href={item.href}
              className={cn("flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium",
                isActive(item.href) ? "text-teal-700" : "text-slate-500")}>
              <item.icon className="h-5 w-5" />
              {item.label.replace(" appointment", "").replace("Live ", "")}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}

"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  BarChart3, Bell, CalendarCheck, CalendarPlus, FlaskConical, Home, LayoutDashboard,
  LogOut, Receipt, ShieldCheck, Users, type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/services/api-client";
import type { Role } from "@/lib/types";
import { ROLE_SLUGS, cn, dashboardHome, dashboardPath, initialOf, titleCase } from "@/lib/utils";
import { Logo } from "@/components/brand/logo";
import { Skeleton } from "@/components/ui/skeleton";
import { MobileTabBar, type TabItem } from "@/components/layout/mobile-tab-bar";

export interface NavItem { href: string; label: string; icon: LucideIcon; roles: Role[] }
interface NavDef { path: string; label: string; icon: LucideIcon; roles: Role[] }
const NAV_DEFS: NavDef[] = [
  { path: "", label: "Overview", icon: LayoutDashboard, roles: ["PATIENT", "DOCTOR", "RECEPTIONIST", "LAB_TECH", "PATHOLOGIST", "ADMIN"] },
  { path: "book", label: "Book appointment", icon: CalendarPlus, roles: ["PATIENT", "RECEPTIONIST"] },
  { path: "appointments", label: "Appointments", icon: CalendarCheck, roles: ["PATIENT", "DOCTOR", "RECEPTIONIST", "ADMIN"] },
  { path: "queue", label: "Live queue", icon: Users, roles: ["PATIENT", "DOCTOR", "RECEPTIONIST", "ADMIN"] },
  { path: "lab", label: "Lab reports", icon: FlaskConical, roles: ["PATIENT", "DOCTOR", "RECEPTIONIST", "LAB_TECH", "PATHOLOGIST", "ADMIN"] },
  { path: "billing", label: "Billing", icon: Receipt, roles: ["PATIENT", "RECEPTIONIST", "ADMIN"] },
  { path: "patients", label: "Patients", icon: Users, roles: ["DOCTOR", "RECEPTIONIST", "LAB_TECH", "PATHOLOGIST", "ADMIN"] },
  { path: "notifications", label: "Notifications", icon: Bell, roles: ["PATIENT", "DOCTOR", "RECEPTIONIST", "LAB_TECH", "PATHOLOGIST", "ADMIN"] },
  { path: "analytics", label: "Admin analytics", icon: BarChart3, roles: ["ADMIN"] },
];

interface TabDef { path: string; label: string; icon: LucideIcon; center?: boolean }
const TAB_DEFS: Record<Role, TabDef[]> = {
  PATIENT: [
    { path: "", label: "Home", icon: Home },
    { path: "appointments", label: "Visits", icon: CalendarCheck },
    { path: "book", label: "Book", icon: CalendarPlus, center: true },
    { path: "lab", label: "Reports", icon: FlaskConical },
  ],
  DOCTOR: [
    { path: "", label: "Home", icon: Home },
    { path: "appointments", label: "Visits", icon: CalendarCheck },
    { path: "queue", label: "Queue", icon: Users, center: true },
    { path: "lab", label: "Reports", icon: FlaskConical },
  ],
  RECEPTIONIST: [
    { path: "", label: "Home", icon: Home },
    { path: "appointments", label: "Visits", icon: CalendarCheck },
    { path: "book", label: "Book", icon: CalendarPlus, center: true },
    { path: "queue", label: "Queue", icon: Users },
  ],
  LAB_TECH: [
    { path: "", label: "Home", icon: Home },
    { path: "patients", label: "Patients", icon: Users },
    { path: "lab", label: "Lab", icon: FlaskConical, center: true },
    { path: "notifications", label: "Alerts", icon: Bell },
  ],
  PATHOLOGIST: [
    { path: "", label: "Home", icon: Home },
    { path: "patients", label: "Patients", icon: Users },
    { path: "lab", label: "Approve", icon: FlaskConical, center: true },
    { path: "notifications", label: "Alerts", icon: Bell },
  ],
  ADMIN: [
    { path: "", label: "Home", icon: Home },
    { path: "appointments", label: "Visits", icon: CalendarCheck },
    { path: "analytics", label: "Analytics", icon: BarChart3, center: true },
    { path: "billing", label: "Billing", icon: Receipt },
  ],
};

export function useRequireRole(...roles: Role[]) {
  const { user, loading } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (loading) return;
    if (!user) router.replace("/login?next=" + encodeURIComponent(window.location.pathname));
    else if (roles.length && !roles.includes(user.role)) router.replace(dashboardHome(user.role));
  }, [user, loading, router]); // eslint-disable-line react-hooks/exhaustive-deps
  return { user, loading };
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [unread, setUnread] = useState(0);
  useEffect(() => {
    if (loading) return;
    if (!user) { router.replace("/login?next=" + encodeURIComponent(pathname)); return; }
    const slug = pathname.split("/")[2];
    if (slug && Object.values(ROLE_SLUGS).includes(slug) && slug !== ROLE_SLUGS[user.role]) {
      router.replace(dashboardHome(user.role));
    }
  }, [user, loading, pathname, router]);
  // Real unread count for the bell dot; refetch on navigation so marking
  // notifications read clears it.
  useEffect(() => {
    if (!user) return;
    api<any>("/api/notifications").then((d) => setUnread(d?.unreadCount ?? 0)).catch(() => {});
  }, [user, pathname]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-[#f7faff]">
        <div className="flex h-16 items-center border-b border-[#e3eaf4] bg-white px-4"><Logo compact /></div>
        <div className="mx-auto max-w-6xl space-y-4 p-4 sm:p-6">
          <Skeleton className="h-9 w-64" />
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-[20px]" />)}
          </div>
          <Skeleton className="h-72 rounded-[20px]" />
        </div>
      </div>
    );
  }

  if (pathname === "/dashboard") return <>{children}</>;
  const items: NavItem[] = NAV_DEFS.filter((i) => i.roles.includes(user.role))
    .map((i) => ({ href: dashboardPath(user.role, i.path), label: i.label, icon: i.icon, roles: i.roles }));
  const home = dashboardHome(user.role);
  const isActive = (href: string) => href === home ? pathname === href : pathname.startsWith(href);
  const tabs: TabItem[] = TAB_DEFS[user.role].map((t) => ({ href: dashboardPath(user.role, t.path), label: t.label, icon: t.icon, center: t.center }));
  const tabHrefs = new Set(tabs.map((t) => t.href));
  const more: TabItem[] = [
    ...items.filter((i) => !tabHrefs.has(i.href)).map((i) => ({ href: i.href, label: i.label, icon: i.icon })),
    { href: "/", label: "Niramoy home", icon: Home },
  ];
  const signOut = () => { logout(); router.push("/"); };
  const current = items.find((i) => isActive(i.href));

  return (
    <div className="min-h-screen bg-[#f7faff]">
      {/* desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[272px] flex-col overflow-hidden bg-[#172554] lg:flex">
        <div className="dot-grid-light pointer-events-none absolute inset-x-0 top-0 h-56 opacity-30 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div className="pointer-events-none absolute -left-20 top-40 h-56 w-56 rounded-full blob-blue-deep" />
        <div className="relative border-b border-white/10 px-5 py-5"><Logo href="/" light /></div>
        <p className="relative px-6 pb-2 pt-5 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-blue-300/80">Workspace</p>
        <nav className="stagger relative flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {items.map((item) => {
            const active = isActive(item.href);
            return (
              <Link key={item.href} href={item.href}
                className={cn("group relative flex items-center gap-3 rounded-xl px-3.5 py-[11px] text-sm font-semibold transition-[background-color,color,transform] duration-200 active:scale-[.98]",
                  active ? "bg-white text-blue-900 shadow-[0_14px_28px_-14px_rgba(0,0,0,.55)]" : "text-blue-100/85 hover:bg-white/10 hover:text-white")}>
                {active && <span className="anim-indicator absolute left-0 top-1/2 h-6 w-1 rounded-r-full bg-orange-500" />}
                <item.icon className={cn("h-5 w-5 transition-transform duration-200 group-hover:scale-110", active ? "text-blue-700" : "text-blue-300")} />
                {item.label}
                {item.href.endsWith("/queue") && (
                  <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-orange-500/15 px-2 py-0.5 text-[10px] font-extrabold text-orange-300">
                    <span className="live-dot h-1.5 w-1.5 rounded-full bg-orange-400" />LIVE
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="relative border-t border-white/10 p-4">
          <div className="flex items-center gap-3 rounded-2xl bg-white/[0.07] p-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-500 font-[family-name:var(--font-display)] text-sm font-extrabold text-white">{initialOf(user.name, user.email)}</span>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-sm font-bold text-white">{user.name || user.email}</p>
              <p className="mt-0.5 flex items-center gap-1 text-[11.5px] font-medium text-blue-200"><ShieldCheck className="h-3.5 w-3.5 text-orange-400" />{titleCase(user.role)}</p>
            </div>
            <button aria-label="Sign out" onClick={signOut} className="rounded-xl p-2 text-blue-200 transition-colors hover:bg-white/10 hover:text-white"><LogOut className="h-5 w-5" /></button>
          </div>
        </div>
      </aside>

      {/* mobile app header */}
      <header className="sticky top-0 z-40 border-b border-[#e3eaf4]/80 bg-white lg:hidden">
        <div className="flex h-[60px] items-center justify-between px-4">
          <Logo href="/" />
          <div className="flex items-center gap-1.5">
            <Link href={dashboardPath(user.role, "notifications")} aria-label="Notifications" className="relative rounded-full bg-blue-50 p-2.5 text-blue-800 active:scale-95">
              <Bell className="h-5 w-5" />
              {unread > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-orange-500 ring-2 ring-white" />}
            </Link>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-700 text-sm font-extrabold text-white" aria-label={user.name || user.email}>{initialOf(user.name, user.email)}</span>
          </div>
        </div>
      </header>

      {/* desktop topbar */}
      <header className="sticky top-0 z-30 hidden border-b border-[#e3eaf4]/80 bg-[#f7faff] lg:ml-[272px] lg:block">
        <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between px-8">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-blue-700">{titleCase(user.role)} workspace</p>
            <p className="font-[family-name:var(--font-display)] text-[17px] font-extrabold tracking-tight text-[#0b1b33]">{current?.label ?? "Dashboard"}</p>
          </div>
          <div className="flex items-center gap-2.5">
            <Link href={dashboardPath(user.role, "notifications")} aria-label="Notifications" className="relative rounded-full border border-[#e3eaf4] bg-white p-2.5 text-slate-600 transition-shadow hover:shadow-md">
              <Bell className="h-5 w-5" />
              {unread > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-orange-500 ring-2 ring-white" />}
            </Link>
            <Link href="/" className="flex items-center gap-2 rounded-full border border-[#e3eaf4] bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-shadow hover:shadow-md">
              <Home className="h-4 w-4 text-blue-700" /> Site home
            </Link>
          </div>
        </div>
      </header>

      <main key={pathname} className="anim-rise mx-auto max-w-6xl px-4 pb-[calc(96px+env(safe-area-inset-bottom))] pt-5 sm:px-6 lg:ml-[272px] lg:px-8 lg:pb-12 lg:pt-7">
        {children}
      </main>

      <MobileTabBar tabs={tabs} more={more} userName={user.name || user.email} userMeta={`${user.email} · ${titleCase(user.role)}`} onLogout={signOut} />
    </div>
  );
}

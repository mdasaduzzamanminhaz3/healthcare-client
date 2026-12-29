"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronRight, LogOut, Menu, X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TabItem { href: string; label: string; icon: LucideIcon; center?: boolean }

export function MobileTabBar({
  tabs, more = [], userName, userMeta, onLogout,
}: {
  tabs: TabItem[];
  more?: TabItem[];
  userName?: string;
  userMeta?: string;
  onLogout?: () => void;
}) {
  const pathname = usePathname();
  const [sheet, setSheet] = useState(false);
  useEffect(() => { setSheet(false); }, [pathname]);
  useEffect(() => {
    document.body.style.overflow = sheet ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [sheet]);

  const isActive = (href: string) =>
    href === "/" || href === "/dashboard" ? pathname === href : pathname.startsWith(href.split("#")[0]) && !href.includes("#");

  const slots: (TabItem | "more")[] = more.length ? [...tabs, "more"] : tabs;

  return (
    <>
      <nav aria-label="Mobile" className="fixed inset-x-0 bottom-0 z-50 border-t border-[#e3eaf4] bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_30px_-18px_rgba(23,37,84,.35)] backdrop-blur-md md:hidden">
        <div className="mx-auto grid max-w-lg" style={{ gridTemplateColumns: `repeat(${slots.length}, minmax(0,1fr))` }}>
          {slots.map((slot, i) => {
            if (slot === "more") {
              return (
                <button key="more" onClick={() => setSheet(true)} aria-label="More options"
                  className="flex min-h-[58px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-slate-500 active:text-blue-700">
                  <Menu className="h-[22px] w-[22px]" />More
                </button>
              );
            }
            const active = isActive(slot.href);
            if (slot.center) {
              return (
                <Link key={slot.href + i} href={slot.href} aria-label={slot.label} className="relative flex min-h-[58px] flex-col items-center justify-end pb-1.5">
                  <span className={cn(
                    "absolute -top-5 flex h-[52px] w-[52px] items-center justify-center rounded-full border-4 border-[#f7faff] bg-orange-500 text-white shadow-[0_12px_24px_-8px_rgba(249,115,22,.75)] transition-transform duration-200 active:scale-90",
                    active && "bg-orange-600",
                  )}>
                    <slot.icon className="h-6 w-6" strokeWidth={2.4} />
                  </span>
                  <span className={cn("text-[11px] font-bold", active ? "text-orange-600" : "text-slate-600")}>{slot.label}</span>
                </Link>
              );
            }
            return (
              <Link key={slot.href + i} href={slot.href}
                className={cn("relative flex min-h-[58px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors",
                  active ? "text-blue-700" : "text-slate-500")}>
                {active && <span className="absolute top-0 h-[3px] w-8 rounded-b-full bg-orange-500" />}
                <slot.icon className={cn("h-[22px] w-[22px] transition-transform duration-200", active && "-translate-y-0.5 scale-110")} strokeWidth={active ? 2.4 : 2} />
                {slot.label}
              </Link>
            );
          })}
        </div>
      </nav>

      {sheet && (
        <div className="fixed inset-0 z-[60] md:hidden" role="dialog" aria-modal="true" aria-label="More">
          <button aria-label="Close" onClick={() => setSheet(false)} className="anim-fade absolute inset-0 bg-[#0b1b33]/50 backdrop-blur-[2px]" />
          <div className="anim-sheet absolute inset-x-0 bottom-0 max-h-[82dvh] overflow-y-auto rounded-t-[26px] bg-white pb-[calc(env(safe-area-inset-bottom)+18px)] shadow-2xl">
            <div className="sticky top-0 bg-white px-5 pb-2 pt-3">
              <div className="mx-auto h-1.5 w-11 rounded-full bg-slate-200" />
              <div className="mt-3 flex items-center justify-between">
                {userName ? (
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-700 font-[family-name:var(--font-display)] text-base font-extrabold text-white">{userName.charAt(0)}</span>
                    <span className="leading-tight">
                      <span className="block text-[15px] font-bold text-[#0b1b33]">{userName}</span>
                      {userMeta && <span className="block text-xs text-slate-500">{userMeta}</span>}
                    </span>
                  </div>
                ) : <p className="font-[family-name:var(--font-display)] text-lg font-extrabold text-[#0b1b33]">Menu</p>}
                <button aria-label="Close menu" onClick={() => setSheet(false)} className="rounded-full bg-slate-100 p-2 text-slate-600 active:scale-95"><X className="h-5 w-5" /></button>
              </div>
            </div>
            <div className="px-3 pt-1">
              {more.map((item) => (
                <Link key={item.href} href={item.href}
                  className={cn("flex items-center gap-3.5 rounded-2xl px-3 py-3.5 text-[15px] font-semibold active:bg-blue-50",
                    isActive(item.href) ? "bg-blue-50 text-blue-800" : "text-slate-700")}>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><item.icon className="h-5 w-5" /></span>
                  <span className="flex-1">{item.label}</span>
                  <ChevronRight className="h-4.5 w-4.5 text-slate-300" />
                </Link>
              ))}
              {onLogout && (
                <button onClick={() => { setSheet(false); onLogout(); }}
                  className="mt-1 flex w-full items-center gap-3.5 rounded-2xl px-3 py-3.5 text-left text-[15px] font-semibold text-red-600 active:bg-red-50">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50"><LogOut className="h-5 w-5" /></span>
                  Sign out
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

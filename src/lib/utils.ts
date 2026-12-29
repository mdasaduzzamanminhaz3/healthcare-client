import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Role } from "./types";
export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }
export function formatDate(d?: string | null) {
  if (!d) return "—";
  const date = new Date(d.length === 10 ? d + "T00:00:00" : d);
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
export function formatMoney(v?: string | number | null) {
  const n = Number(v ?? 0);
  if (!Number.isFinite(n)) return "৳0";
  return "৳" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}
/** Local (not UTC) YYYY-MM-DD — Dhaka is UTC+6, toISOString shifts the day. */
export function localDateString(d: Date = new Date()) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
/** Crash-safe avatar initial from a possibly-missing name/email. */
export function initialOf(name?: string | null, email?: string | null) {
  return (name?.trim() || email?.trim() || "?").charAt(0);
}
export function titleCase(s?: string | null) {
  return (s ?? "").replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

export function formatTime(t?: string | null) {
  if (!t) return "—";
  const m = t.match(/^(\d{1,2}):(\d{2})/);
  if (!m) return t;
  let h = Number(m[1]); const min = m[2];
  const suffix = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${min} ${suffix}`;
}
export function formatDateTime(d?: string | null) {
  if (!d) return "—";
  const date = new Date(d);
  if (isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) +
    ", " + date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}
export function humanizeKey(k: string) {
  return k.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replaceAll("_", " ")
    .toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

/** URL slug per role: /dashboard/<slug>/... */
export const ROLE_SLUGS: Record<Role, string> = {
  PATIENT: "patient", DOCTOR: "doctor", RECEPTIONIST: "receptionist",
  LAB_TECH: "lab-tech", PATHOLOGIST: "pathologist", ADMIN: "admin",
};
export function roleSlug(role: Role) { return ROLE_SLUGS[role]; }
/** Role dashboard home, e.g. /dashboard/patient */
export function dashboardHome(role: Role) { return `/dashboard/${ROLE_SLUGS[role]}`; }
/** Role dashboard sub-page, e.g. dashboardPath(role, "lab") -> /dashboard/patient/lab */
export function dashboardPath(role: Role, sub = "") {
  return dashboardHome(role) + (sub ? `/${sub}` : "");
}

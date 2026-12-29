import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }
export function formatDate(d?: string | null) {
  if (!d) return "—";
  const date = new Date(d.length === 10 ? d + "T00:00:00" : d);
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
export function formatMoney(v?: string | number | null) {
  const n = Number(v ?? 0);
  return "৳" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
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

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

import { DashboardShell } from "@/views/dashboard/DashboardShell";
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}

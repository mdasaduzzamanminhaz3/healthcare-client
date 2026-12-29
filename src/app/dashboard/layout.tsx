import { DashboardShell } from "@/views/dashboard/shared/DashboardShell";
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}

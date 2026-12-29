"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { dashboardHome } from "@/lib/utils";
import { Logo } from "@/components/brand/logo";
import { Skeleton } from "@/components/ui/skeleton";

/** /dashboard -> the signed-in user's role home, e.g. /dashboard/patient */
export default function DashboardIndexPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (loading) return;
    router.replace(user ? dashboardHome(user.role) : "/login?next=%2Fdashboard");
  }, [user, loading, router]);
  return (
    <div className="min-h-screen bg-[#f7faff]">
      <div className="flex h-16 items-center border-b border-[#e3eaf4] bg-white px-4"><Logo compact /></div>
      <div className="mx-auto max-w-6xl space-y-4 p-4 sm:p-6">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-72 rounded-[20px]" />
      </div>
    </div>
  );
}

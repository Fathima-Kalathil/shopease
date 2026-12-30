"use client";

import { DashboardView } from "@/components/admin/dashboard-view";
import { Loading } from "@/components/form";
import { Dashboard } from "@/lib/api";
import { useAdmin } from "@/lib/admin";
import { useFetch } from "@/lib/hooks";

export default function AdminDashboard() {
  const { admin, token } = useAdmin();
  const { data, loading, error } = useFetch<Dashboard>("/admin/dashboard", token);

  if (loading) return <Loading />;
  if (error || !data) {
    return <p className="p-10 text-center text-sm text-red-600">{error || "Could not load the dashboard."}</p>;
  }

  const now = new Date();
  const hour = now.getHours();

  return (
    <DashboardView
      data={data}
      name={admin?.name.split(" ")[0] ?? "there"}
      greeting={hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"}
      today={now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
    />
  );
}

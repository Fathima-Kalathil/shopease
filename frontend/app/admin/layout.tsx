"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { AdminProvider, useAdmin } from "@/lib/admin";

function Gate({ children }: { children: React.ReactNode }) {
  const { admin, ready } = useAdmin();
  const pathname = usePathname();
  const router = useRouter();
  const onLogin = pathname === "/admin/login";

  useEffect(() => {
    if (ready && !admin && !onLogin) router.replace("/admin/login");
  }, [ready, admin, onLogin, router]);

  if (onLogin) return <>{children}</>;

  if (!ready || !admin) {
    return <p className="p-10 text-center text-sm text-slate-500">Loading...</p>;
  }

  return <AdminShell>{children}</AdminShell>;
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminProvider>
      <Gate>{children}</Gate>
    </AdminProvider>
  );
}

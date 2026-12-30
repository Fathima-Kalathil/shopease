"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BagIcon, CloseIcon, ExternalIcon, LayoutIcon, LogoutIcon, MenuIcon, PackageIcon, TagIcon, UsersIcon,
} from "@/components/icons";
import { useAdmin } from "@/lib/admin";

const groups = [
  { title: "Overview", items: [{ href: "/admin", label: "Dashboard", icon: LayoutIcon }] },
  {
    title: "Sales",
    items: [
      { href: "/admin/orders", label: "Orders", icon: BagIcon },
      { href: "/admin/customers", label: "Customers", icon: UsersIcon },
    ],
  },
  {
    title: "Catalog",
    items: [
      { href: "/admin/products", label: "Products", icon: PackageIcon },
      { href: "/admin/categories", label: "Categories", icon: TagIcon },
      { href: "/admin/inventory", label: "Inventory", icon: PackageIcon },
    ],
  },
];

const allItems = groups.flatMap((g) => g.items);
const isActive = (pathname: string, href: string) =>
  href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { admin, logout } = useAdmin();
  const pathname = usePathname();
  const router = useRouter();

  const initials = (admin?.name ?? "A")
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="flex h-full flex-col bg-slate-900 text-slate-300">
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-white/10 px-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-400 text-lg font-bold text-slate-900">
          S
        </span>
        <div className="leading-tight">
          <p className="font-semibold text-white">ShopEase</p>
          <p className="text-xs text-slate-400">Admin console</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label="Admin">
        {groups.map((group) => (
          <div key={group.title} className="mb-6">
            <p className="px-3 pb-2 text-xs font-medium uppercase tracking-wider text-slate-500">{group.title}</p>
            {group.items.map((item) => {
              const active = isActive(pathname, item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    active ? "bg-teal-400/15 text-white" : "text-slate-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon className={`h-5 w-5 ${active ? "text-teal-300" : "text-slate-500 group-hover:text-slate-300"}`} />
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-white/10 p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-700 text-sm font-semibold text-white">
            {initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white">{admin?.name}</p>
            <p className="truncate text-xs text-slate-400">{admin?.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={async () => {
            await logout();
            router.replace("/admin/login");
          }}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 py-2 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
        >
          <LogoutIcon className="h-4 w-4" /> Sign out
        </button>
      </div>
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const current = allItems.find((item) => isActive(pathname, item.href))?.label ?? "Admin";

  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-screen">
        <Sidebar />
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-slate-950/60" onClick={() => setOpen(false)} aria-hidden />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85%] shadow-2xl">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="absolute right-3 top-4 z-10 rounded-md p-1 text-slate-400 hover:text-white"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
            <Sidebar onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-8">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="rounded-md p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          >
            <MenuIcon className="h-5 w-5" />
          </button>

          <p className="text-sm text-slate-500">
            Admin <span className="mx-1 text-slate-300">/</span>
            <span className="font-medium text-slate-900">{current}</span>
          </p>

          <Link
            href="/"
            target="_blank"
            className="ml-auto flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            View store <ExternalIcon className="h-4 w-4" />
          </Link>
        </header>

        <main>{children}</main>
      </div>
    </div>
  );
}

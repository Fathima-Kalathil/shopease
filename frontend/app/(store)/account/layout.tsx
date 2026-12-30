"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Loading } from "@/components/form";
import { LogoutIcon } from "@/components/icons";
import { useRequireUser } from "@/lib/store";

const sections = [
  { title: "Home", links: [{ href: "/account", label: "Dashboard" }] },
  { title: "Orders", links: [{ href: "/account/orders", label: "Orders & Refunds" }] },
  {
    title: "Account",
    links: [
      { href: "/account/profile", label: "Profile" },
      { href: "/account/security", label: "Security" },
      { href: "/account/addresses", label: "Addresses" },
      { href: "/account/wishlist", label: "Wishlist" },
    ],
  },
];

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const { user, ready, logout } = useRequireUser();
  const pathname = usePathname();
  const router = useRouter();

  if (!ready || !user) return <Loading />;

  const isActive = (href: string) =>
    href === "/account" ? pathname === "/account" : pathname.startsWith(href);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="grid gap-8 md:grid-cols-[260px_1fr]">
        <aside>
          <nav className="rounded-lg border border-neutral-200" aria-label="Account">
            <div className="p-5">
              <p className="text-sm text-neutral-500">Account</p>
              <p className="mt-1 text-lg font-semibold">{user.name}</p>
            </div>

            {sections.map((section) => (
              <div key={section.title} className="border-t border-neutral-200 py-3">
                <p className="px-5 pb-1 text-xs text-neutral-500">{section.title}</p>
                {section.links.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    className={`block border-l-4 px-4 py-2 text-sm ${
                      isActive(l.href)
                        ? "border-neutral-800 font-semibold"
                        : "border-transparent text-neutral-700 hover:bg-neutral-50"
                    }`}
                  >
                    {l.label}
                  </Link>
                ))}
              </div>
            ))}
          </nav>

          <button
            type="button"
            onClick={async () => {
              await logout();
              router.push("/");
            }}
            className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-md border border-neutral-800 text-sm font-medium hover:bg-neutral-50"
          >
            <LogoutIcon className="h-4 w-4" /> Logout
          </button>
        </aside>

        <div>{children}</div>
      </div>
    </main>
  );
}

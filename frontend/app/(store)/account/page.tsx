"use client";

import Link from "next/link";
import { HeartIcon, MailIcon, MapPinIcon, PackageIcon, PhoneIcon, ShieldIcon, UserIcon } from "@/components/icons";
import { formatPhone } from "@/lib/api";
import { useStore } from "@/lib/store";

const cards = [
  { href: "/account/orders", icon: PackageIcon, color: "text-emerald-600", title: "Orders & Refunds", text: "Track and manage your orders" },
  { href: "/account/profile", icon: UserIcon, color: "text-sky-600", title: "Profile", text: "Edit your profile" },
  { href: "/account/security", icon: ShieldIcon, color: "text-green-600", title: "Security", text: "Change your password" },
  { href: "/account/addresses", icon: MapPinIcon, color: "text-orange-500", title: "Addresses", text: "Save addresses for a hassle-free checkout" },
  { href: "/account/wishlist", icon: HeartIcon, color: "text-red-500", title: "Wishlist", text: "All your saved products" },
];

export default function AccountHome() {
  const { user } = useStore();
  if (!user) return null;

  return (
    <div>
      <section className="rounded-lg border border-neutral-200 bg-neutral-50 p-6">
        <h1 className="text-2xl font-semibold tracking-tight">Hi, {user.name}</h1>
        <div className="mt-5 space-y-2 text-sm text-neutral-700">
          <p className="flex items-center gap-2"><MailIcon className="h-4 w-4" /> {user.email}</p>
          {user.phone && <p className="flex items-center gap-2"><PhoneIcon className="h-4 w-4" /> {formatPhone(user.phone)}</p>}
        </div>
      </section>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(({ href, icon: Icon, color, title, text }) => (
          <Link
            key={href}
            href={href}
            className="flex min-h-48 flex-col items-center justify-center rounded-lg border border-neutral-200 p-6 text-center transition hover:border-neutral-400"
          >
            <Icon className={`h-10 w-10 ${color}`} />
            <p className="mt-4 font-semibold">{title}</p>
            <p className="mt-1 text-xs text-neutral-500">{text}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

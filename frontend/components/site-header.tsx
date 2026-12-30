"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  BagIcon, CloseIcon, FacebookIcon, HeartIcon, InstagramIcon, MailIcon,
  MenuIcon, PhoneIcon, SearchIcon, UserIcon, YoutubeIcon,
} from "@/components/icons";
import { useStore } from "@/lib/store";

const nav = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Shop Online" },
  { href: "/products?deals=1", label: "Deals" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const { user, cart, wishlist, ready } = useStore();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  const isActive = (href: string) => (href === "/" ? pathname === "/" : !href.includes("?") && pathname.startsWith(href));

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) router.push(`/products?search=${encodeURIComponent(query.trim())}`);
    setSearchOpen(false);
    setQuery("");
  };

  const iconBtn = "relative flex h-10 w-10 items-center justify-center rounded-full text-neutral-800 transition hover:bg-neutral-100";

  return (
    <>
      <div className="bg-neutral-700 text-sm text-white">
        <div className="mx-auto flex h-10 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-4">
            <FacebookIcon className="h-4 w-4" />
            <InstagramIcon className="h-4 w-4" />
            <YoutubeIcon className="h-4 w-4" />
          </div>
          <p className="hidden sm:block">Welcome to our site</p>
          <div className="flex items-center gap-4">
            <span className="hidden items-center gap-2 md:flex">
              <MailIcon className="h-4 w-4" /> hello@shopease.test
            </span>
            <span className="flex items-center gap-2">
              <PhoneIcon className="h-4 w-4" /> +971 50 000 0000
            </span>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-4">
          <Link href="/" className="font-serif text-2xl font-bold tracking-tight">
            Shop<span className="text-neutral-500">Ease</span>
          </Link>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`border-b-2 py-1 text-sm font-medium ${
                  isActive(item.href) ? "border-neutral-900" : "border-transparent hover:border-neutral-300"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1">
            <button type="button" onClick={() => setSearchOpen((o) => !o)} className={iconBtn} aria-label="Search">
              <SearchIcon className="h-6 w-6" />
            </button>
            <Link href={ready && user ? "/account" : "/login"} className={iconBtn} aria-label="Account">
              <UserIcon className="h-6 w-6" />
            </Link>
            <Link
              href={ready && user ? "/account/wishlist" : "/login"}
              className={iconBtn}
              aria-label={`Wishlist${wishlist.length ? `, ${wishlist.length} items` : ""}`}
            >
              <HeartIcon className="h-6 w-6" filled={wishlist.length > 0} />
              {wishlist.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-medium text-white">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <Link href="/cart" className={iconBtn} aria-label="Cart">
              <BagIcon className="h-6 w-6" />
              {cart.count > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-neutral-800 px-1 text-xs font-medium text-white">
                  {cart.count}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className={`${iconBtn} md:hidden`}
              aria-label="Menu"
            >
              {menuOpen ? <CloseIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {searchOpen && (
          <form onSubmit={submitSearch} className="border-t border-neutral-200 bg-white">
            <div className="mx-auto flex max-w-6xl gap-2 px-4 py-3">
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products..."
                className="h-11 flex-1 rounded-md border border-neutral-300 px-3 text-sm outline-none focus:border-neutral-700"
              />
              <button type="submit" className="h-11 rounded-md bg-neutral-700 px-6 text-sm font-medium text-white hover:bg-neutral-800">
                Search
              </button>
            </div>
          </form>
        )}

        {menuOpen && (
          <nav className="border-t border-neutral-200 bg-white md:hidden" aria-label="Mobile">
            <div className="mx-auto flex max-w-6xl flex-col px-4 py-2">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="border-b border-neutral-100 py-3 text-sm font-medium last:border-0"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </nav>
        )}
      </header>
    </>
  );
}

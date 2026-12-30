import Link from "next/link";
import { FacebookIcon, InstagramIcon, MailIcon, MapPinIcon, PhoneIcon, YoutubeIcon } from "@/components/icons";

const column = "text-base font-semibold text-neutral-900";
const linkClass = "text-sm text-neutral-600 hover:text-neutral-900 hover:underline";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-neutral-200 bg-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr_1.3fr]">
        <div>
          <p className="font-serif text-2xl font-bold tracking-tight">
            Shop<span className="text-neutral-500">Ease</span>
          </p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-neutral-600">
            Shop with confidence: quality products, secure payments and dependable customer support.
          </p>
          <div className="mt-5 flex items-center gap-4 text-neutral-800">
            <FacebookIcon className="h-6 w-6" />
            <InstagramIcon className="h-6 w-6" />
            <YoutubeIcon className="h-6 w-6" />
          </div>
        </div>

        <nav aria-label="Quick links">
          <p className={column}>Quick links</p>
          <ul className="mt-4 space-y-3">
            <li><Link href="/" className={linkClass}>Home</Link></li>
            <li><Link href="/about" className={linkClass}>About</Link></li>
            <li><Link href="/products" className={linkClass}>Shop Online</Link></li>
            <li><Link href="/products?deals=1" className={linkClass}>Deals</Link></li>
          </ul>
        </nav>

        <nav aria-label="Help">
          <p className={column}>Help</p>
          <ul className="mt-4 space-y-3">
            <li><Link href="/contact" className={linkClass}>Contact</Link></li>
            <li><Link href="/account/orders" className={linkClass}>Track order</Link></li>
            <li><Link href="/account" className={linkClass}>My account</Link></li>
          </ul>
        </nav>

        <nav aria-label="Legal">
          <p className={column}>Legal</p>
          <ul className="mt-4 space-y-3">
            <li><Link href="/policy/terms" className={linkClass}>Terms and Conditions</Link></li>
            <li><Link href="/policy/privacy" className={linkClass}>Privacy Policy</Link></li>
            <li><Link href="/policy/returns" className={linkClass}>Return and Cancellation</Link></li>
            <li><Link href="/policy/shipping" className={linkClass}>Shipping and Delivery</Link></li>
          </ul>
        </nav>

        <div>
          <p className={column}>Get in touch</p>
          <ul className="mt-4 space-y-3 text-sm text-neutral-600">
            <li className="flex items-center gap-3"><PhoneIcon className="h-5 w-5 shrink-0 text-neutral-800" /> +971 50 000 0000</li>
            <li className="flex items-center gap-3"><MailIcon className="h-5 w-5 shrink-0 text-neutral-800" /> hello@shopease.test</li>
            <li className="flex items-start gap-3"><MapPinIcon className="mt-0.5 h-5 w-5 shrink-0 text-neutral-800" /> Abu Dhabi, United Arab Emirates</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-neutral-200">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-sm text-neutral-500">
          <p>© {new Date().getFullYear()} ShopEase. All rights reserved. Demo store: payments are simulated.</p>
          <div className="flex items-center gap-2" aria-label="Accepted cards">
            {["Visa", "Mastercard"].map((b) => (
              <span key={b} className="rounded border border-neutral-300 px-3 py-1 text-xs font-semibold text-neutral-700">
                {b}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

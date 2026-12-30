"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CheckIcon, UserIcon } from "@/components/icons";
import { useStore } from "@/lib/store";

const steps = [
  { n: 1, label: "Cart", href: "/cart" },
  { n: 2, label: "Address", href: "/checkout/address" },
  { n: 3, label: "Payment", href: "/checkout/payment" },
];

export function CheckoutHeader() {
  const pathname = usePathname();
  const { user } = useStore();

  const current = pathname.startsWith("/checkout/payment") ? 3 : pathname.startsWith("/checkout/address") ? 2 : 1;

  return (
    <header className="border-b border-neutral-200 bg-white">
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="font-serif text-2xl font-bold tracking-tight">
          Shop<span className="text-neutral-500">Ease</span>
        </Link>

        <ol className="flex items-center gap-2 sm:gap-4" aria-label="Checkout progress">
          {steps.map((step, i) => {
            const done = step.n < current;
            const active = step.n === current;
            const circle = `flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold ${
              done || active ? "bg-neutral-800 text-white" : "bg-neutral-200 text-neutral-500"
            }`;

            const content = (
              <>
                <span className={circle}>{done ? <CheckIcon className="h-4 w-4" /> : step.n}</span>
                <span className={`hidden text-sm sm:inline ${active ? "font-semibold" : "text-neutral-500"}`}>
                  {step.label}
                </span>
              </>
            );

            return (
              <li key={step.n} className="flex items-center gap-2 sm:gap-4" aria-current={active ? "step" : undefined}>
                {done ? (
                  <Link href={step.href} className="flex items-center gap-2">
                    {content}
                  </Link>
                ) : (
                  <span className="flex items-center gap-2">{content}</span>
                )}
                {i < steps.length - 1 && <span className="h-px w-6 bg-neutral-300 sm:w-12" aria-hidden />}
              </li>
            );
          })}
        </ol>

        <div className="hidden items-center gap-2 border-l border-neutral-200 pl-4 md:flex">
          <UserIcon className="h-8 w-8 text-neutral-700" />
          <div className="leading-tight">
            <p className="text-xs text-neutral-500">Account</p>
            <p className="text-sm font-medium">{user?.name.split(" ")[0]}</p>
          </div>
        </div>
      </div>
    </header>
  );
}

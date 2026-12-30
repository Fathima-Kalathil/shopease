import Link from "next/link";
import { CheckoutHeader } from "@/components/checkout-header";
import { ShieldIcon } from "@/components/icons";

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <CheckoutHeader />
      <div className="min-h-[70vh]">{children}</div>
      <footer className="mx-auto max-w-6xl px-4 pb-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-neutral-200 pt-6 text-sm">
          <p className="flex items-center gap-3">
            <ShieldIcon className="h-8 w-8 text-green-600" />
            <span className="text-base font-semibold">100% secured payments</span>
          </p>
          <p className="text-neutral-600">
            Need help?{" "}
            <Link href="/contact" className="font-medium text-neutral-900 underline underline-offset-4">
              Contact us
            </Link>
          </p>
        </div>
      </footer>
    </>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ErrorNote, Field, inputClass, inputErrorClass, Loading, primaryBtn } from "@/components/form";
import { LockIcon } from "@/components/icons";
import { OrderOverview } from "@/components/order-overview";
import { api, errorMessage, expiryError, formatPhone, formatPrice, nameError, Order, passesLuhn } from "@/lib/api";
import { formatAddress, useCheckoutAddress } from "@/lib/checkout";
import { useRequireUser } from "@/lib/store";

type Errors = Partial<Record<"holder" | "number" | "expiry" | "cvv", string>>;

const groupCard = (v: string) => v.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
const formatExpiry = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

export default function PaymentStep() {
  const { user, token, ready, cart, refreshCart } = useRequireUser();
  const router = useRouter();
  const address = useCheckoutAddress();

  const [holder, setHolder] = useState("");
  const [number, setNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (address === null) router.replace("/checkout/address");
  }, [address, router]);

  if (!ready || !user || !address || done) {
    return <Loading text={done ? "Finishing your order..." : "Loading..."} />;
  }

  if (cart.items.length === 0) {
    return (
      <main className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold">Your cart is empty</h1>
        <Link href="/products" className={`${primaryBtn} mt-6`}>Browse products</Link>
      </main>
    );
  }

  const cls = (key: keyof Errors) => (errors[key] ? inputErrorClass : inputClass);

  const useDemoCard = () => {
    setHolder((h) => h || user.name);
    setNumber("4242 4242 4242 4242");
    setExpiry("12/30");
    setCvv("123");
    setErrors({});
  };

  const pay = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const found: Errors = {
      holder: nameError(holder, "Cardholder name"),
      number: passesLuhn(number) && number.replace(/\D/g, "").length === 16 ? "" : "Enter a valid 16-digit card number.",
      expiry: expiryError(expiry),
      cvv: /^\d{3,4}$/.test(cvv) ? "" : "Enter the 3 or 4 digit CVV.",
    };
    (Object.keys(found) as (keyof Errors)[]).forEach((k) => {
      if (!found[k]) delete found[k];
    });
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setPaying(true);
    try {
      const order = await api<Order>("/orders", {
        method: "POST",
        token,
        body: {
          shipping_name: address.name,
          shipping_phone: address.phone,
          shipping_address: formatAddress(address),
          card_holder: holder.trim(),
          card_number: number,
          card_expiry: expiry,
          card_cvv: cvv,
        },
      });
      setDone(true);
      await refreshCart().catch(() => {});
      router.replace(`/order-confirmation/${order.id}`);
    } catch (err) {
      setError(errorMessage(err));
      setPaying(false);
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Payment</h1>

      <form onSubmit={pay} noValidate className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <section className="rounded-lg border border-neutral-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Delivering to</h2>
              <Link href="/checkout/address" className="text-sm font-medium underline underline-offset-4">Change</Link>
            </div>
            <p className="mt-3 text-sm font-medium">{address.name} · {formatPhone(address.phone)}</p>
            <p className="text-sm text-neutral-600">{formatAddress(address)}</p>
          </section>

          <section className="rounded-lg border border-neutral-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <LockIcon className="h-5 w-5" /> Card payment
              </h2>
              <button type="button" onClick={useDemoCard} className="text-sm font-medium underline underline-offset-4">
                Use demo card
              </button>
            </div>
            <p className="mt-3 rounded-md bg-neutral-50 px-3 py-2 text-sm text-neutral-600">
              Demo mode: no real payment is taken. <strong>4242 4242 4242 4242</strong> succeeds and{" "}
              <strong>4000 0000 0000 0002</strong> is declined. Use any future expiry and any 3-digit CVV.
            </p>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field label="Name on card" required error={errors.holder}>
                  <input value={holder} onChange={(e) => setHolder(e.target.value)} autoComplete="cc-name" placeholder="As printed on the card" className={cls("holder")} />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Card number" required error={errors.number}>
                  <input inputMode="numeric" autoComplete="cc-number" value={number} onChange={(e) => setNumber(groupCard(e.target.value))} placeholder="1234 5678 9012 3456" className={cls("number")} />
                </Field>
              </div>
              <Field label="Expiry (MM/YY)" required error={errors.expiry}>
                <input inputMode="numeric" autoComplete="cc-exp" value={expiry} onChange={(e) => setExpiry(formatExpiry(e.target.value))} placeholder="12/30" className={cls("expiry")} />
              </Field>
              <Field label="CVV" required error={errors.cvv}>
                <input inputMode="numeric" autoComplete="cc-csc" maxLength={4} value={cvv} onChange={(e) => setCvv(e.target.value.replace(/\D/g, ""))} placeholder="123" className={cls("cvv")} />
              </Field>
            </div>
          </section>
        </div>

        <OrderOverview cart={cart}>
          <ErrorNote message={error} />
          <button type="submit" disabled={paying} className={`${primaryBtn} h-12 w-full`}>
            {paying ? "Processing payment..." : `Pay ${formatPrice(cart.subtotal)}`}
          </button>
          <Link href="/checkout/address" className="block text-center text-sm text-neutral-600 underline-offset-4 hover:underline">
            ← Back to address
          </Link>
        </OrderOverview>
      </form>
    </main>
  );
}

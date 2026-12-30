"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import { Loading, outlineBtn, primaryBtn } from "@/components/form";
import { CheckIcon } from "@/components/icons";
import { ProductImage } from "@/components/product-image";
import { StatusBadge } from "@/components/status-badge";
import { formatDate, formatPhone, formatPrice, Order } from "@/lib/api";
import { CHECKOUT_KEY } from "@/lib/checkout";
import { useFetch } from "@/lib/hooks";
import { useRequireUser } from "@/lib/store";

export default function OrderConfirmationPage() {
  const { id } = useParams<{ id: string }>();
  const { user, token, ready } = useRequireUser();
  const { data: order, loading, error } = useFetch<Order>(`/orders/${id}`, token);

  // The order is placed, so the address kept for checkout is no longer needed.
  useEffect(() => {
    sessionStorage.removeItem(CHECKOUT_KEY);
  }, []);

  if (!ready || !user || loading) return <Loading />;
  if (error || !order) return <p className="py-20 text-center text-sm text-red-600">{error || "Order not found."}</p>;

  const row = "flex justify-between gap-4 py-2 text-sm";

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <div className="text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-700">
          <CheckIcon className="h-8 w-8" />
        </span>
        <h1 className="mt-5 text-3xl font-semibold tracking-tight">
          Thank you, {user.name.split(" ")[0]}! Your order is confirmed.
        </h1>
        <p className="mt-2 text-neutral-600">
          Order <strong>#{order.id}</strong> was placed on {formatDate(order.created_at)}.
        </p>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        <section className="rounded-lg border border-neutral-200 p-6">
          <h2 className="text-lg font-semibold">Payment details</h2>
          <dl className="mt-3 divide-y divide-neutral-100">
            <div className={row}><dt className="text-neutral-600">Status</dt><dd><StatusBadge status={order.payment_status} /></dd></div>
            <div className={row}><dt className="text-neutral-600">Amount paid</dt><dd className="font-semibold">{formatPrice(order.total)}</dd></div>
            <div className={row}><dt className="text-neutral-600">Method</dt><dd>{order.payment_method ?? "Card"}</dd></div>
            {order.payment_reference && (
              <div className={row}><dt className="text-neutral-600">Reference</dt><dd className="font-mono text-xs">{order.payment_reference}</dd></div>
            )}
            <div className={row}><dt className="text-neutral-600">Date</dt><dd>{formatDate(order.created_at)}</dd></div>
          </dl>
        </section>

        <section className="rounded-lg border border-neutral-200 p-6">
          <h2 className="text-lg font-semibold">Delivery details</h2>
          <p className="mt-3 text-sm font-medium">{order.shipping_name}</p>
          <p className="text-sm text-neutral-600">{formatPhone(order.shipping_phone)}</p>
          <p className="mt-1 text-sm text-neutral-600">{order.shipping_address}</p>
          <p className="mt-4 text-sm text-neutral-500">Status: <StatusBadge status={order.status} /></p>
        </section>
      </div>

      <section className="mt-6 rounded-lg border border-neutral-200">
        <h2 className="border-b border-neutral-200 px-6 py-4 text-lg font-semibold">Order summary</h2>
        <ul className="divide-y divide-neutral-100">
          {order.items?.map((item) => (
            <li key={item.id} className="flex items-center gap-4 px-6 py-4">
              <div className="overflow-hidden rounded-md bg-neutral-50">
                <ProductImage src={item.product?.image_url ?? null} alt={item.product?.name ?? "Product"} className="h-14 w-14" />
              </div>
              <div className="flex-1">
                <p className="font-medium">{item.product?.name ?? "Product no longer available"}</p>
                <p className="text-sm text-neutral-500">{formatPrice(item.price)} × {item.quantity}</p>
              </div>
              <p className="font-semibold">{formatPrice(Number(item.price) * item.quantity)}</p>
            </li>
          ))}
        </ul>
        <div className="flex justify-between border-t border-neutral-200 px-6 py-4 text-lg font-semibold">
          <span>Total</span>
          <span>{formatPrice(order.total)}</span>
        </div>
      </section>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href={`/account/orders/${order.id}`} className={primaryBtn}>View order</Link>
        <Link href="/products" className={outlineBtn}>Continue shopping</Link>
      </div>
    </main>
  );
}

"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useConfirm } from "@/components/confirm-dialog";
import { ErrorNote, Loading, outlineBtn } from "@/components/form";
import { ProductImage } from "@/components/product-image";
import { StatusBadge } from "@/components/status-badge";
import { api, errorMessage, formatDate, formatPhone, formatPrice, Order } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import { useStore } from "@/lib/store";

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { token, notify } = useStore();
  const confirm = useConfirm();
  const { data: order, setData, loading, error } = useFetch<Order>(`/orders/${id}`, token);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");

  if (loading) return <Loading />;
  if (error || !order) return <p className="text-sm text-red-600">{error || "Order not found."}</p>;

  const canCancel = order.status === "pending" || order.status === "processing" || order.status === "on_hold";
  const row = "flex justify-between gap-4 py-2 text-sm";

  const cancel = async () => {
    const ok = await confirm({
      title: "Cancel this order?",
      message: `Order #${order.id} will be cancelled, the items go back into stock and your payment of ${formatPrice(order.total)} will be refunded.`,
      confirmLabel: "Yes, cancel order",
      cancelLabel: "Keep order",
      danger: true,
    });
    if (!ok) return;

    setCancelling(true);
    setCancelError("");
    try {
      setData(await api<Order>(`/orders/${order.id}/cancel`, { method: "POST", token }));
      notify("Order cancelled and payment refunded");
    } catch (e) {
      setCancelError(errorMessage(e));
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div>
      <Link href="/account/orders" className="text-sm text-neutral-600 underline-offset-4 hover:underline">
        ← All orders
      </Link>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Order #{order.id}</h1>
          <p className="text-sm text-neutral-500">Placed on {formatDate(order.created_at)}</p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={order.status} />
          <StatusBadge status={order.payment_status} />
        </div>
      </div>

      <ul className="mt-6 divide-y divide-neutral-200 rounded-lg border border-neutral-200">
        {order.items?.map((item) => (
          <li key={item.id} className="flex items-center gap-4 p-4">
            <div className="overflow-hidden rounded-md bg-neutral-50">
              <ProductImage src={item.product?.image_url ?? null} alt={item.product?.name ?? "Product"} className="h-16 w-16" />
            </div>
            <div className="flex-1">
              <p className="font-medium">{item.product?.name ?? "Product no longer available"}</p>
              <p className="text-sm text-neutral-500">{formatPrice(item.price)} × {item.quantity}</p>
            </div>
            <p className="font-semibold">{formatPrice(Number(item.price) * item.quantity)}</p>
          </li>
        ))}
        <li className="flex justify-between p-4 text-lg font-semibold">
          <span>Total</span>
          <span>{formatPrice(order.total)}</span>
        </li>
      </ul>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <section className="rounded-lg border border-neutral-200 p-5">
          <h2 className="font-semibold">Delivery details</h2>
          <p className="mt-2 text-sm text-neutral-700">{order.shipping_name}</p>
          <p className="text-sm text-neutral-700">{formatPhone(order.shipping_phone)}</p>
          <p className="text-sm text-neutral-700">{order.shipping_address}</p>
        </section>

        <section className="rounded-lg border border-neutral-200 p-5">
          <h2 className="font-semibold">Payment details</h2>
          <dl className="mt-1 divide-y divide-neutral-100">
            <div className={row}><dt className="text-neutral-600">Status</dt><dd><StatusBadge status={order.payment_status} /></dd></div>
            <div className={row}><dt className="text-neutral-600">Method</dt><dd>{order.payment_method ?? "Card"}</dd></div>
            {order.payment_reference && (
              <div className={row}><dt className="text-neutral-600">Reference</dt><dd className="font-mono text-xs">{order.payment_reference}</dd></div>
            )}
          </dl>
        </section>
      </div>

      {canCancel && (
        <div className="mt-6 space-y-3">
          <ErrorNote message={cancelError} />
          <button type="button" onClick={cancel} disabled={cancelling} className={outlineBtn}>
            {cancelling ? "Cancelling..." : "Cancel order"}
          </button>
        </div>
      )}
    </div>
  );
}

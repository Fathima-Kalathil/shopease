"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useConfirm } from "@/components/confirm-dialog";
import { Fulfilment } from "@/components/admin/fulfilment";
import { adminBtn, AdminPage, Card } from "@/components/admin/ui";
import { ErrorNote, Loading } from "@/components/form";
import { ProductImage } from "@/components/product-image";
import { StatusBadge } from "@/components/status-badge";
import { api, errorMessage, formatDate, formatPrice, Order } from "@/lib/api";
import { useAdmin } from "@/lib/admin";
import { useFetch } from "@/lib/hooks";

const actions: Record<string, [string, string][]> = {
  pending: [["processing", "Accept order"], ["on_hold", "Put on hold"], ["cancelled", "Cancel order"]],
  on_hold: [["processing", "Accept order"], ["cancelled", "Cancel order"]],
  processing: [["on_hold", "Put on hold"], ["cancelled", "Cancel order"]],
  shipped: [["delivered", "Mark delivered"]],
};

export default function AdminOrderDetail() {
  const { id } = useParams<{ id: string }>();
  const { token } = useAdmin();
  const confirm = useConfirm();
  const { data: order, setData, loading, error } = useFetch<Order>(`/admin/orders/${id}`, token);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  if (loading) return <Loading />;
  if (error || !order) return <p className="p-10 text-center text-sm text-red-600">{error || "Order not found."}</p>;

  const update = async (selected: string) => {
    if (selected === "cancelled") {
      const ok = await confirm({
        title: `Cancel order #${order.id}?`,
        message: "The items go back into stock and a paid order is marked as refunded.",
        confirmLabel: "Cancel order",
        cancelLabel: "Keep order",
        danger: true,
      });
      if (!ok) return;
    }
    setSaving(true);
    setMessage("");
    try {
      setData(await api<Order>(`/admin/orders/${order.id}`, { method: "PUT", token, body: { status: selected } }));
    } catch (e) {
      setMessage(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminPage
      title={`Order #${order.id}`}
      subtitle={`Placed on ${formatDate(order.created_at)}`}
      actions={<Link href="/admin/orders" className="text-sm font-medium text-teal-700 hover:underline">← All orders</Link>}
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
        <Card title="Items">
          <ul className="divide-y divide-slate-100">
            {order.items?.map((item) => (
              <li key={item.id} className="flex items-center gap-4 py-3">
                <div className="overflow-hidden rounded bg-slate-100"><ProductImage src={item.product?.image_url ?? null} alt={item.product?.name ?? "Product"} className="h-12 w-12" /></div>
                <div className="flex-1">
                  <p className="font-medium">{item.product?.name ?? "Product removed"}</p>
                  <p className="text-sm text-slate-500">{formatPrice(item.price)} × {item.quantity}</p>
                </div>
                <p className="font-semibold">{formatPrice(Number(item.price) * item.quantity)}</p>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex justify-between border-t border-slate-200 pt-3 text-lg font-semibold">
            <span>Total</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </Card>
        <Fulfilment order={order} token={token} onChange={setData} />
        </div>

        <div className="space-y-6">
          <Card title="Status">
            <div className="mb-3 flex items-center gap-2">
              <StatusBadge status={order.status} />
              <StatusBadge status={order.payment_status} />
            </div>
            <ErrorNote message={message} />
            <div className="space-y-2">
              {((order as { shipments?: unknown[] }).shipments?.length ? [] : actions[order.status] ?? []).map(([to, label]) => (
                <button key={to} type="button" disabled={saving} onClick={() => update(to)} className={`${adminBtn} w-full`}>{label}</button>
              ))}
            </div>
          </Card>

          <Card title="Payment">
            <p className="text-sm text-slate-700">{order.payment_method ?? "Card"}</p>
            {order.payment_reference && <p className="font-mono text-xs text-slate-500">{order.payment_reference}</p>}
          </Card>

          <Card title="Customer">
            <p className="font-medium">{order.user?.name}</p>
            <p className="text-sm text-slate-600">{order.user?.email}</p>
          </Card>

          <Card title="Delivery">
            <p className="text-sm text-slate-700">{order.shipping_name}</p>
            <p className="text-sm text-slate-700">{order.shipping_phone}</p>
            <p className="text-sm text-slate-700">{order.shipping_address}</p>
          </Card>
        </div>
      </div>
    </AdminPage>
  );
}

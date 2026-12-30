"use client";

import Link from "next/link";
import { Loading, primaryBtn } from "@/components/form";
import { ProductImage } from "@/components/product-image";
import { StatusBadge } from "@/components/status-badge";
import { formatDate, formatPrice, Order } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import { useStore } from "@/lib/store";

export default function OrdersPage() {
  const { token } = useStore();
  const { data: orders, loading, error } = useFetch<Order[]>("/orders", token);

  if (loading) return <Loading />;
  if (error) return <p className="text-sm text-red-600">{error}</p>;

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Orders & Refunds</h1>

      {orders && orders.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-neutral-300 p-10 text-center">
          <p className="font-medium">You have not placed any orders yet.</p>
          <Link href="/products" className={`${primaryBtn} mt-4`}>Start shopping</Link>
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {orders?.map((order) => (
            <li key={order.id} className="rounded-lg border border-neutral-200 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">Order #{order.id}</p>
                  <p className="text-sm text-neutral-500">Placed on {formatDate(order.created_at)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={order.status} />
                  <StatusBadge status={order.payment_status} />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-4">
                <div className="flex -space-x-2">
                  {order.items?.slice(0, 4).map((item) => (
                    <div key={item.id} className="overflow-hidden rounded-md border-2 border-white">
                      <ProductImage src={item.product?.image_url ?? null} alt={item.product?.name ?? "Product"} className="h-12 w-12" />
                    </div>
                  ))}
                </div>
                <div className="text-right">
                  <p className="text-sm text-neutral-500">{order.items?.length ?? 0} item(s)</p>
                  <p className="font-semibold">{formatPrice(order.total)}</p>
                </div>
              </div>

              <Link href={`/account/orders/${order.id}`} className="mt-4 inline-block text-sm font-medium underline underline-offset-4">
                View details
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

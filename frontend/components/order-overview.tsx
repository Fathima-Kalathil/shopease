import { formatPrice, Cart } from "@/lib/api";

export function OrderOverview({ cart, children }: { cart: Cart; children?: React.ReactNode }) {
  return (
    <aside className="h-fit rounded-lg border border-neutral-200 bg-white p-6 lg:sticky lg:top-6">
      <h2 className="text-lg font-semibold">Overview</h2>

      <dl className="mt-4 space-y-3 text-sm">
        <div className="flex justify-between">
          <dt>
            Item total
            <span className="block text-xs text-neutral-500">
              ({cart.count} {cart.count === 1 ? "item" : "items"})
            </span>
          </dt>
          <dd className="font-medium">{formatPrice(cart.subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-neutral-600">Delivery</dt>
          <dd className="font-medium text-green-700">Free</dd>
        </div>
      </dl>

      <div className="mt-5 border-t border-dashed border-neutral-300 pt-5">
        <div className="flex items-baseline justify-between">
          <span className="text-lg font-semibold">Estimated total</span>
          <span className="text-xl font-semibold">{formatPrice(cart.subtotal)}</span>
        </div>
        <p className="mt-1 text-right text-xs text-neutral-500">Inclusive of all charges</p>
      </div>

      {children && <div className="mt-6 space-y-3">{children}</div>}
    </aside>
  );
}

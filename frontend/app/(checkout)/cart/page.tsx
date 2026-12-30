"use client";

import Link from "next/link";
import { Loading, primaryBtn } from "@/components/form";
import { HeartIcon, TrashIcon } from "@/components/icons";
import { OrderOverview } from "@/components/order-overview";
import { ProductImage } from "@/components/product-image";
import { CartItem, errorMessage, formatPrice } from "@/lib/api";
import { useRequireUser } from "@/lib/store";

export default function CartPage() {
  const { user, ready, cart, updateCartItem, removeCartItem, toggleWishlist, isWishlisted, notify } = useRequireUser();

  if (!ready || !user) return <Loading />;

  const run = async (action: () => Promise<void>) => {
    try {
      await action();
    } catch (e) {
      notify(errorMessage(e), "error");
    }
  };

  const saveForLater = (item: CartItem) =>
    run(async () => {
      if (!isWishlisted(item.product.id)) await toggleWishlist(item.product.id);
      await removeCartItem(item.id);
    });

  if (cart.items.length === 0) {
    return (
      <main className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold">Your cart is empty</h1>
        <p className="mt-2 text-neutral-500">Add something you like and it will show up here.</p>
        <Link href="/products" className={`${primaryBtn} mt-6`}>Continue shopping</Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">
          Shopping cart <span className="font-normal text-neutral-500">({cart.count} {cart.count === 1 ? "item" : "items"})</span>
        </h1>
        <p className="text-xl font-semibold">Total {formatPrice(cart.subtotal)}</p>
      </div>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_380px]">
        <ul className="space-y-4">
          {cart.items.map((item) => {
            const low = item.product.stock <= 5;
            return (
              <li key={item.id} className="flex gap-5 rounded-lg border border-neutral-200 bg-white p-5">
                <Link href={`/products/${item.product.slug}`} className="shrink-0 overflow-hidden rounded-md bg-neutral-50">
                  <ProductImage src={item.product.image_url} alt={item.product.name} className="h-28 w-28" />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                  <div className="flex justify-between gap-4">
                    <div className="min-w-0">
                      <Link href={`/products/${item.product.slug}`} className="block truncate text-lg font-medium hover:underline">
                        {item.product.name}
                      </Link>
                      <p className="mt-1 text-sm text-neutral-500">{formatPrice(item.product.price)} each</p>
                    </div>
                    <p className="shrink-0 text-lg font-semibold">{formatPrice(Number(item.product.price) * item.quantity)}</p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center rounded-md border border-neutral-300">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          disabled={item.quantity <= 1}
                          onClick={() => run(() => updateCartItem(item.id, item.quantity - 1))}
                          className="h-9 w-9 hover:bg-neutral-50 disabled:text-neutral-300"
                        >
                          −
                        </button>
                        <span className="w-8 text-center text-sm">{item.quantity}</span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => run(() => updateCartItem(item.id, item.quantity + 1))}
                          className="h-9 w-9 hover:bg-neutral-50"
                        >
                          +
                        </button>
                      </div>
                      <span className={`text-sm font-medium ${low ? "text-amber-600" : "text-green-700"}`}>
                        {low ? `Only ${item.product.stock} left` : "In stock"}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-sm">
                      <button type="button" onClick={() => saveForLater(item)} className="flex items-center gap-1.5 hover:underline">
                        <HeartIcon className="h-4 w-4" /> Save for later
                      </button>
                      <span className="h-5 w-px bg-neutral-300" aria-hidden />
                      <button type="button" onClick={() => run(() => removeCartItem(item.id))} className="flex items-center gap-1.5 text-red-600 hover:underline">
                        <TrashIcon className="h-4 w-4" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <OrderOverview cart={cart}>
          <Link href="/checkout/address" className={`${primaryBtn} h-12 w-full`}>Proceed to checkout</Link>
          <Link href="/products" className="block text-center text-sm text-neutral-600 underline-offset-4 hover:underline">
            ← Continue shopping
          </Link>
        </OrderOverview>
      </div>
    </main>
  );
}

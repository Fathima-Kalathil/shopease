"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { HeartIcon, MinusIcon, PlusIcon } from "@/components/icons";
import { errorMessage } from "@/lib/api";
import { useStore } from "@/lib/store";

export function ProductActions({ productId, stock }: { productId: number; stock: number }) {
  const { user, addToCart, isWishlisted, toggleWishlist, notify } = useStore();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);

  const wished = isWishlisted(productId);

  if (stock <= 0) {
    return <p className="mt-6 text-sm font-medium text-red-600">This product is out of stock.</p>;
  }

  const requireLogin = () => {
    notify("Please sign in first", "error");
    router.push("/login");
  };

  const add = async (goToCart: boolean) => {
    if (!user) return requireLogin();
    setBusy(true);
    try {
      await addToCart(productId, qty);
      notify("Added to your cart");
      if (goToCart) router.push("/cart");
    } catch (e) {
      notify(errorMessage(e, "Could not add to cart"), "error");
    } finally {
      setBusy(false);
    }
  };

  const heart = async () => {
    if (!user) return requireLogin();
    try {
      await toggleWishlist(productId);
    } catch (e) {
      notify(errorMessage(e), "error");
    }
  };

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center rounded-md border border-neutral-300">
          <button type="button" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))} className="flex h-11 w-11 items-center justify-center hover:bg-neutral-50">
            <MinusIcon className="h-4 w-4" />
          </button>
          <span className="w-10 text-center text-sm font-medium">{qty}</span>
          <button type="button" aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(stock, 20, q + 1))} className="flex h-11 w-11 items-center justify-center hover:bg-neutral-50">
            <PlusIcon className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => add(false)}
          disabled={busy}
          className="h-11 flex-1 rounded-md bg-neutral-700 px-6 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-60"
        >
          {busy ? "Adding..." : "Add to Cart"}
        </button>

        <button
          type="button"
          onClick={heart}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          className="flex h-11 w-11 items-center justify-center rounded-md border border-neutral-300 hover:bg-neutral-50"
        >
          <HeartIcon filled={wished} className={`h-5 w-5 ${wished ? "text-red-500" : ""}`} />
        </button>
      </div>

      <button
        type="button"
        onClick={() => add(true)}
        disabled={busy}
        className="mt-3 h-11 w-full rounded-md border border-neutral-800 text-sm font-medium transition hover:bg-neutral-50 disabled:opacity-60"
      >
        Buy now
      </button>
    </div>
  );
}

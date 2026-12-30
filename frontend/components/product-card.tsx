"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { HeartIcon } from "@/components/icons";
import { Price } from "@/components/price";
import { ProductImage } from "@/components/product-image";
import { discountPercent, errorMessage, Product } from "@/lib/api";
import { useStore } from "@/lib/store";

export function ProductCard({ product }: { product: Product }) {
  const { user, addToCart, isWishlisted, toggleWishlist, notify } = useStore();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const wished = isWishlisted(product.id);
  const outOfStock = product.stock <= 0;
  const discount = discountPercent(product);

  const requireLogin = () => {
    notify("Please sign in first", "error");
    router.push("/login");
  };

  const add = async () => {
    if (!user) return requireLogin();
    setBusy(true);
    try {
      await addToCart(product.id, 1);
      notify(`${product.name} added to your cart`);
    } catch (e) {
      notify(errorMessage(e, "Could not add to cart"), "error");
    } finally {
      setBusy(false);
    }
  };

  const heart = async () => {
    if (!user) return requireLogin();
    try {
      await toggleWishlist(product.id);
    } catch (e) {
      notify(errorMessage(e), "error");
    }
  };

  return (
    <div className="flex flex-col rounded-lg border border-neutral-200 bg-white p-3">
      <div className="relative">
        <Link href={`/products/${product.slug}`} className="block overflow-hidden rounded-md bg-neutral-50">
          <ProductImage src={product.image_url} alt={product.name} className="aspect-square w-full" />
        </Link>

        <button
          type="button"
          onClick={heart}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm transition hover:bg-white"
        >
          <HeartIcon filled={wished} className={`h-5 w-5 ${wished ? "text-red-500" : "text-neutral-800"}`} />
        </button>

        {discount > 0 && (
          <span className="absolute left-2 top-2 rounded bg-neutral-800 px-2 py-0.5 text-xs font-medium text-white">
            {discount}% off
          </span>
        )}
      </div>

      <div className="mt-3 flex-1">
        <Link href={`/products/${product.slug}`} className="block text-sm font-medium leading-snug hover:underline">
          {product.name}
        </Link>
        <div className="mt-1">
          <Price price={product.price} compare={product.compare_price} />
        </div>
      </div>

      <button
        type="button"
        onClick={add}
        disabled={busy || outOfStock}
        className="mt-4 h-11 w-full rounded-md bg-neutral-700 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-300"
      >
        {outOfStock ? "Out of stock" : busy ? "Adding..." : "Add to Cart"}
      </button>
    </div>
  );
}

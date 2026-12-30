"use client";

import Link from "next/link";
import { primaryBtn } from "@/components/form";
import { ProductCard } from "@/components/product-card";
import { useStore } from "@/lib/store";

export default function WishlistPage() {
  const { wishlist } = useStore();

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Wishlist</h1>

      {wishlist.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-neutral-300 p-10 text-center">
          <p className="font-medium">Your wishlist is empty.</p>
          <p className="mt-1 text-sm text-neutral-500">Tap the heart on any product to save it here.</p>
          <Link href="/products" className={`${primaryBtn} mt-4`}>Browse products</Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-3">
          {wishlist.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

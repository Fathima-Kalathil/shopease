"use client";

import { useRouter } from "next/navigation";

export function SortSelect({ value, params }: { value: string; params: Record<string, string> }) {
  const router = useRouter();

  return (
    <select
      value={value}
      aria-label="Sort products"
      onChange={(e) => {
        const next = new URLSearchParams(params);
        next.set("sort", e.target.value);
        router.push(`/products?${next.toString()}`);
      }}
      className="h-9 rounded-md border border-neutral-300 bg-white px-2 text-sm outline-none focus:border-neutral-700"
    >
      <option value="newest">Newest first</option>
      <option value="price_asc">Price: low to high</option>
      <option value="price_desc">Price: high to low</option>
      <option value="name">Name: A to Z</option>
    </select>
  );
}

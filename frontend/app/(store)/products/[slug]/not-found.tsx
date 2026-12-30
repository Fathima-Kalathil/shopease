import Link from "next/link";

export default function ProductNotFound() {
  return (
    <main className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">Product not found</h1>
      <p className="mt-2 text-neutral-500">It may have been removed or is no longer available.</p>
      <Link href="/products" className="mt-6 inline-flex h-11 items-center rounded-md bg-neutral-700 px-6 text-sm font-medium text-white hover:bg-neutral-800">
        Back to shop
      </Link>
    </main>
  );
}

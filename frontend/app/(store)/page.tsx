import Link from "next/link";
import { LockIcon, RefreshIcon, TruckIcon } from "@/components/icons";
import { ProductCard } from "@/components/product-card";
import { api, Category, Paginated, Product } from "@/lib/api";

export default async function Home() {
  const [latest, deals, categories] = await Promise.all([
    api<Paginated<Product>>("/products?per_page=8"),
    api<Paginated<Product>>("/products?per_page=4&deals=1"),
    api<Category[]>("/categories"),
  ]);

  const perks = [
    { icon: TruckIcon, title: "Free delivery", text: "On every order across the UAE" },
    { icon: RefreshIcon, title: "Easy returns", text: "Cancel an order before it ships" },
    { icon: LockIcon, title: "Secure checkout", text: "Your card details are never stored" },
  ];

  return (
    <main>
      <section className="bg-neutral-100">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <h1 className="font-serif text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              Good things for every corner of your day.
            </h1>
            <p className="mt-4 max-w-md text-neutral-600">
              Electronics, fashion, home essentials and stationery, picked for quality and delivered across the UAE.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/products" className="inline-flex h-12 items-center rounded-md bg-neutral-800 px-8 text-sm font-medium text-white hover:bg-neutral-900">
                Shop online
              </Link>
              <Link href="/products?deals=1" className="inline-flex h-12 items-center rounded-md border border-neutral-800 px-8 text-sm font-medium hover:bg-white">
                See deals
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/products?category=${c.slug}`}
                className="rounded-lg border border-neutral-200 bg-white p-5 transition hover:border-neutral-400"
              >
                <p className="font-medium">{c.name}</p>
                <p className="mt-1 text-sm text-neutral-500">{c.products_count ?? 0} products</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-neutral-200">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:grid-cols-3">
          {perks.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-start gap-3">
              <Icon className="mt-0.5 h-6 w-6 shrink-0 text-neutral-700" />
              <div>
                <p className="text-sm font-semibold">{title}</p>
                <p className="text-sm text-neutral-500">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-semibold tracking-tight">Latest products</h2>
          <Link href="/products" className="text-sm font-medium underline-offset-4 hover:underline">
            View all
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {latest.data.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {deals.data.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-14">
          <div className="flex items-end justify-between">
            <h2 className="text-2xl font-semibold tracking-tight">Deals this week</h2>
            <Link href="/products?deals=1" className="text-sm font-medium underline-offset-4 hover:underline">
              View all deals
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {deals.data.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

import Link from "next/link";
import { GridIcon } from "@/components/icons";
import { ProductCard } from "@/components/product-card";
import { SortSelect } from "@/components/sort-select";
import { api, Category, Paginated, Product } from "@/lib/api";

type SP = {
  search?: string;
  category?: string;
  sort?: string;
  page?: string;
  min_price?: string;
  max_price?: string;
  cols?: string;
  deals?: string;
};

const FILTER_KEYS = ["search", "category", "min_price", "max_price", "deals", "cols"] as const;

export default async function ProductsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const cols = sp.cols === "3" ? 3 : 4;
  const sort = sp.sort ?? "newest";

  const apiQuery = new URLSearchParams({ per_page: "12" });
  (["search", "category", "sort", "page", "min_price", "max_price", "deals"] as const).forEach((k) => {
    if (sp[k]) apiQuery.set(k, sp[k]!);
  });

  const [products, categories] = await Promise.all([
    api<Paginated<Product>>(`/products?${apiQuery.toString()}`),
    api<Category[]>("/categories"),
  ]);

  // Builds a link that keeps the current filters and changes only what you pass in.
  const link = (overrides: Partial<Record<keyof SP, string | undefined>>) => {
    const merged: Record<string, string | undefined> = { ...sp, ...overrides };
    const q = new URLSearchParams();
    Object.entries(merged).forEach(([k, v]) => {
      if (v) q.set(k, v);
    });
    const qs = q.toString();
    return qs ? `/products?${qs}` : "/products";
  };

  const paramsWithoutSort: Record<string, string> = {};
  FILTER_KEYS.forEach((k) => {
    if (sp[k]) paramsWithoutSort[k] = sp[k]!;
  });

  const activeCategory = categories.find((c) => c.slug === sp.category);
  const hasFilters = Boolean(sp.search || sp.category || sp.min_price || sp.max_price || sp.deals);

  const sectionClass = "border-b border-neutral-200 py-4";
  const summaryClass = "flex cursor-pointer list-none items-center justify-between text-sm font-medium";

  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <div className="text-center">
        <h1 className="text-3xl font-semibold tracking-tight">
          {sp.deals ? "Deals" : activeCategory ? activeCategory.name : "Shop All"}
        </h1>
        <p className="mt-2 text-neutral-500">
          {sp.search ? `Results for "${sp.search}"` : "Explore our wide range of products"}
        </p>
      </div>

      <nav className="mt-8 text-sm text-neutral-500" aria-label="Breadcrumb">
        <Link href="/" className="hover:underline">Home</Link> <span>›</span>{" "}
        <Link href="/products" className="hover:underline">Shop Online</Link>
        {activeCategory && <> <span>›</span> {activeCategory.name}</>}
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside>
          <p className="border-b border-neutral-200 pb-3 text-sm font-semibold">Browse by</p>

          <details open className={sectionClass}>
            <summary className={summaryClass}>Category <span aria-hidden>+</span></summary>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href={link({ category: undefined, page: undefined })} className={!sp.category ? "font-semibold" : "text-neutral-600 hover:underline"}>
                  All products
                </Link>
              </li>
              {categories.map((c) => (
                <li key={c.id}>
                  <Link href={link({ category: c.slug, page: undefined })} className={sp.category === c.slug ? "font-semibold" : "text-neutral-600 hover:underline"}>
                    {c.name} ({c.products_count ?? 0})
                  </Link>
                </li>
              ))}
            </ul>
          </details>

          <details open={Boolean(sp.min_price || sp.max_price)} className={sectionClass}>
            <summary className={summaryClass}>Price <span aria-hidden>+</span></summary>
            <form action="/products" method="GET" className="mt-3 space-y-3">
              {(["search", "category", "deals", "cols", "sort"] as const).map((k) =>
                sp[k] ? <input key={k} type="hidden" name={k} value={sp[k]} /> : null
              )}
              <div className="flex gap-2">
                <input name="min_price" type="number" min="0" placeholder="Min" defaultValue={sp.min_price ?? ""} className="h-10 w-full rounded-md border border-neutral-300 px-2 text-sm outline-none focus:border-neutral-700" />
                <input name="max_price" type="number" min="0" placeholder="Max" defaultValue={sp.max_price ?? ""} className="h-10 w-full rounded-md border border-neutral-300 px-2 text-sm outline-none focus:border-neutral-700" />
              </div>
              <button type="submit" className="h-10 w-full rounded-md bg-neutral-700 text-sm font-medium text-white hover:bg-neutral-800">
                Apply
              </button>
            </form>
          </details>

          <details open={Boolean(sp.deals)} className={sectionClass}>
            <summary className={summaryClass}>Offers <span aria-hidden>+</span></summary>
            <ul className="mt-3 text-sm">
              <li>
                <Link href={link({ deals: sp.deals ? undefined : "1", page: undefined })} className={sp.deals ? "font-semibold" : "text-neutral-600 hover:underline"}>
                  {sp.deals ? "Showing deals only (clear)" : "Show deals only"}
                </Link>
              </li>
            </ul>
          </details>

          {hasFilters && (
            <Link href="/products" className="mt-4 inline-block text-sm text-neutral-600 underline-offset-4 hover:underline">
              Clear all filters
            </Link>
          )}
        </aside>

        <section>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-4">
            <p className="text-sm text-neutral-600">{products.total} {products.total === 1 ? "result" : "results"}</p>
            <div className="flex items-center gap-4">
              <SortSelect value={sort} params={paramsWithoutSort} />
              <div className="hidden items-center gap-3 text-sm lg:flex">
                <GridIcon className="h-4 w-4" />
                <Link href={link({ cols: "3", page: undefined })} className={cols === 3 ? "font-semibold" : "text-neutral-500 hover:underline"}>3 Column</Link>
                <Link href={link({ cols: "4", page: undefined })} className={cols === 4 ? "font-semibold" : "text-neutral-500 hover:underline"}>4 Column</Link>
              </div>
            </div>
          </div>

          {products.data.length === 0 ? (
            <div className="py-20 text-center">
              <p className="font-medium">No products match your filters.</p>
              <Link href="/products" className="mt-2 inline-block text-sm underline underline-offset-4">
                Clear filters and see everything
              </Link>
            </div>
          ) : (
            <div className={`mt-6 grid grid-cols-2 gap-4 ${cols === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
              {products.data.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}

          {products.last_page > 1 && (
            <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
              {products.current_page > 1 && (
                <Link href={link({ page: String(products.current_page - 1) })} className="rounded-md border border-neutral-300 px-4 py-2 text-sm hover:bg-neutral-50">
                  Previous
                </Link>
              )}
              {Array.from({ length: products.last_page }, (_, i) => i + 1).map((n) => (
                <Link
                  key={n}
                  href={link({ page: String(n) })}
                  aria-current={n === products.current_page ? "page" : undefined}
                  className={`flex h-10 w-10 items-center justify-center rounded-md border text-sm ${
                    n === products.current_page ? "border-neutral-800 bg-neutral-800 text-white" : "border-neutral-300 hover:bg-neutral-50"
                  }`}
                >
                  {n}
                </Link>
              ))}
              {products.current_page < products.last_page && (
                <Link href={link({ page: String(products.current_page + 1) })} className="rounded-md border border-neutral-300 px-4 py-2 text-sm hover:bg-neutral-50">
                  Next
                </Link>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

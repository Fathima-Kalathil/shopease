import Link from "next/link";
import { notFound } from "next/navigation";
import { Price } from "@/components/price";
import { ProductActions } from "@/components/product-actions";
import { ProductCard } from "@/components/product-card";
import { ProductImage } from "@/components/product-image";
import { api, discountPercent, Paginated, Product } from "@/lib/api";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await api<Product>(`/products/${slug}`).catch(() => null);

  if (!product) notFound();

  const related = product.category
    ? (await api<Paginated<Product>>(`/products?category=${product.category.slug}&per_page=5`)).data
        .filter((p) => p.id !== product.id)
        .slice(0, 4)
    : [];

  const discount = discountPercent(product);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <nav className="text-sm text-neutral-500" aria-label="Breadcrumb">
        <Link href="/" className="hover:underline">Home</Link> <span>›</span>{" "}
        <Link href="/products" className="hover:underline">Shop Online</Link>
        {product.category && (
          <>
            {" "}<span>›</span>{" "}
            <Link href={`/products?category=${product.category.slug}`} className="hover:underline">
              {product.category.name}
            </Link>
          </>
        )}
      </nav>

      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <div className="overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50">
          <ProductImage src={product.image_url} alt={product.name} className="aspect-square w-full" />
        </div>

        <div>
          {product.category && <p className="text-sm text-neutral-500">{product.category.name}</p>}
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">{product.name}</h1>

          <div className="mt-4 flex items-center gap-3">
            <Price price={product.price} compare={product.compare_price} large />
            {discount > 0 && (
              <span className="rounded bg-neutral-800 px-2 py-0.5 text-xs font-medium text-white">{discount}% off</span>
            )}
          </div>

          <p className="mt-4 max-w-prose leading-relaxed text-neutral-600">{product.description}</p>

          <p className="mt-4 text-sm">
            {product.stock > 0 ? (
              <span className="text-green-700">
                {product.stock <= 5 ? `Only ${product.stock} left in stock` : "In stock"}
              </span>
            ) : (
              <span className="text-red-600">Out of stock</span>
            )}
          </p>

          <ProductActions productId={product.id} stock={product.stock} />
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-xl font-semibold tracking-tight">You might also like</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

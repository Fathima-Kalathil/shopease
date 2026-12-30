export default function AboutPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">About ShopEase</h1>
      <p className="mt-4 leading-relaxed text-neutral-600">
        ShopEase is a demo online store built to show a complete e-commerce flow: browsing and filtering products,
        a wishlist, a cart, a simulated card checkout, order tracking, and a separate admin panel for managing
        products, categories, orders and customers.
      </p>
      <p className="mt-4 leading-relaxed text-neutral-600">
        The storefront is a Next.js app. It talks to a Laravel REST API with token-based sign in, backed by MySQL.
      </p>
    </main>
  );
}

import { notFound } from "next/navigation";

type Policy = { title: string; sections: { heading: string; body: string }[] };

const policies: Record<string, Policy> = {
  terms: {
    title: "Terms and Conditions",
    sections: [
      { heading: "About this store", body: "ShopEase is a demonstration store. You can browse, add items to a cart and place test orders, but no real goods are shipped and no real payments are taken." },
      { heading: "Your account", body: "You are responsible for keeping your password private. Please give accurate details when you register, because they are used for your orders and deliveries." },
      { heading: "Orders and pricing", body: "Prices are shown in AED. An order is confirmed once payment succeeds. We may cancel an order if an item is out of stock, in which case any payment is refunded." },
      { heading: "Contact", body: "Questions about these terms? Write to hello@shopease.test." },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    sections: [
      { heading: "What we store", body: "Your name, email address, mobile number, saved addresses, wishlist and order history, so we can run your account and deliver your orders." },
      { heading: "Card details", body: "Your full card number and CVV are checked at the moment of payment and are never stored. We keep only the card type and last four digits to show on your order." },
      { heading: "Sign-in", body: "When you sign in, a secure token is kept in your browser. Choosing Remember me keeps it until you log out. Otherwise it is removed when you close the browser tab." },
      { heading: "Your choices", body: "You can update your profile, change your password and remove saved addresses from your account at any time." },
    ],
  },
  returns: {
    title: "Return and Cancellation",
    sections: [
      { heading: "Cancelling an order", body: "You can cancel an order from Orders & Refunds while its status is Pending or Processing. The items go back into stock and a paid order is marked as refunded." },
      { heading: "After dispatch", body: "Once an order is Shipped or Delivered it can no longer be cancelled online. Please contact us and we will help you with a return." },
      { heading: "Refunds", body: "Refunds go back to the card used for the order. In this demo store the refund is simulated." },
    ],
  },
  shipping: {
    title: "Shipping and Delivery",
    sections: [
      { heading: "Where we deliver", body: "We deliver to addresses in the seven emirates of the United Arab Emirates." },
      { heading: "Delivery cost", body: "Delivery is free on every order." },
      { heading: "Delivery time", body: "Orders are usually delivered within 2 to 4 working days. You can follow the status of each order under Orders & Refunds in your account." },
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(policies).map((slug) => ({ slug }));
}

export default async function PolicyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const policy = policies[slug];

  if (!policy) notFound();

  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">{policy.title}</h1>
      <div className="mt-8 space-y-6">
        {policy.sections.map((s) => (
          <section key={s.heading}>
            <h2 className="text-lg font-semibold">{s.heading}</h2>
            <p className="mt-2 leading-relaxed text-neutral-600">{s.body}</p>
          </section>
        ))}
      </div>
    </main>
  );
}

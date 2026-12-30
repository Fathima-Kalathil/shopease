import { MailIcon, MapPinIcon, PhoneIcon } from "@/components/icons";

export default function ContactPage() {
  const rows = [
    { icon: MailIcon, label: "Email", value: "hello@shopease.test" },
    { icon: PhoneIcon, label: "Phone", value: "+971 50 000 0000" },
    { icon: MapPinIcon, label: "Address", value: "Abu Dhabi, United Arab Emirates" },
  ];

  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Contact us</h1>
      <p className="mt-3 text-neutral-600">Questions about an order or a product? We reply within one working day.</p>
      <ul className="mt-8 space-y-4">
        {rows.map(({ icon: Icon, label, value }) => (
          <li key={label} className="flex items-center gap-4 rounded-lg border border-neutral-200 p-4">
            <Icon className="h-6 w-6 text-neutral-700" />
            <div>
              <p className="text-sm text-neutral-500">{label}</p>
              <p className="font-medium">{value}</p>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}

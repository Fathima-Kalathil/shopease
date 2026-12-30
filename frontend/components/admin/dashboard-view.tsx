import Link from "next/link";
import { LineChart } from "@/components/admin/chart";
import { Card, Table, td } from "@/components/admin/ui";
import { AlertIcon, BagIcon, ClockIcon, PackageIcon, TrendingIcon, UsersIcon } from "@/components/icons";
import { ProductImage } from "@/components/product-image";
import { StatusBadge } from "@/components/status-badge";
import { Dashboard, formatDate, formatPrice } from "@/lib/api";

const tones = {
  teal: "bg-teal-50 text-teal-700",
  amber: "bg-amber-50 text-amber-700",
  violet: "bg-violet-50 text-violet-700",
  slate: "bg-slate-100 text-slate-700",
};

function Stat({
  icon: Icon,
  tone,
  label,
  value,
  note,
}: {
  icon: React.ComponentType<{ className?: string }>;
  tone: keyof typeof tones;
  label: string;
  value: string;
  note?: string;
}) {
  return (
    <div className="flex items-start gap-4 rounded-xl bg-white p-5 ring-1 ring-slate-200/80">
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${tones[tone]}`}>
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-slate-500">{label}</p>
        <p className="mt-0.5 truncate text-2xl font-semibold tracking-tight text-slate-900">{value}</p>
        {note && <p className="mt-0.5 text-xs text-slate-500">{note}</p>}
      </div>
    </div>
  );
}

export function DashboardView({
  data,
  name,
  greeting,
  today,
}: {
  data: Dashboard;
  name: string;
  greeting: string;
  today: string;
}) {
  const weekRevenue = data.sales.reduce((sum, d) => sum + d.revenue, 0);
  const weekOrders = data.sales.reduce((sum, d) => sum + d.orders, 0);
  const weekItems = data.sales.reduce((sum, d) => sum + d.items, 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
      <p className="text-sm text-slate-500">{today}</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
        {greeting}, {name}
      </h1>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={TrendingIcon} tone="teal" label="Total sales" value={formatPrice(data.totals.revenue)} note="Cancelled orders excluded" />
        <Stat icon={BagIcon} tone="amber" label="Orders" value={String(data.totals.orders)} note={`${data.totals.pending_orders} waiting to ship`} />
        <Stat icon={UsersIcon} tone="violet" label="Customers" value={String(data.totals.customers)} />
        <Stat icon={PackageIcon} tone="slate" label="Products" value={String(data.totals.products)} note={`${data.totals.low_stock} low on stock`} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card title="Sales" subtitle="Last 7 days" className="lg:col-span-2">
          <p className="text-3xl font-semibold tracking-tight text-slate-900">{formatPrice(weekRevenue)}</p>
          <div className="mt-4">
            <LineChart data={data.sales.map((d) => ({ label: d.label, value: d.revenue }))} format={formatPrice} color="#0f766e" />
          </div>
        </Card>

        <Card title="Needs attention" subtitle="Things to do today">
          <Link
            href="/admin/orders"
            className="flex items-center gap-3 rounded-lg bg-amber-50 p-3 transition hover:bg-amber-100/70"
          >
            <ClockIcon className="h-5 w-5 shrink-0 text-amber-700" />
            <div className="flex-1">
              <p className="text-sm font-medium text-slate-900">
                {data.totals.pending_orders} {data.totals.pending_orders === 1 ? "order" : "orders"} to process
              </p>
              <p className="text-xs text-slate-500">Pending or processing</p>
            </div>
          </Link>

          <div className="mt-5 flex items-center gap-2 text-sm font-medium text-slate-900">
            <AlertIcon className="h-4 w-4 text-rose-600" /> Low stock
          </div>
          {data.low_stock.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">Everything is well stocked.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {data.low_stock.slice(0, 5).map((p) => (
                <li key={p.id} className="flex items-center gap-3">
                  <div className="overflow-hidden rounded-md bg-slate-100">
                    <ProductImage src={p.image_url} alt={p.name} className="h-9 w-9" />
                  </div>
                  <Link href={`/admin/products/${p.id}`} className="flex-1 truncate text-sm text-slate-700 hover:underline">
                    {p.name}
                  </Link>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${p.stock === 0 ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-700"}`}>
                    {p.stock} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Card title="Orders" subtitle="Last 7 days">
          <p className="text-2xl font-semibold tracking-tight text-slate-900">{weekOrders}</p>
          <div className="mt-3">
            <LineChart data={data.sales.map((d) => ({ label: d.label, value: d.orders }))} color="#d97706" />
          </div>
        </Card>
        <Card title="Items sold" subtitle="Last 7 days">
          <p className="text-2xl font-semibold tracking-tight text-slate-900">{weekItems}</p>
          <div className="mt-3">
            <LineChart data={data.sales.map((d) => ({ label: d.label, value: d.items }))} color="#7c3aed" />
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card
          title="Recent orders"
          className="lg:col-span-2"
          action={<Link href="/admin/orders" className="text-sm font-medium text-teal-700 hover:underline">View all</Link>}
        >
          {data.recent_orders.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">No orders yet.</p>
          ) : (
            <Table head={["Order", "Customer", "Date", "Total", "Status"]}>
              {data.recent_orders.map((o) => (
                <tr key={o.id}>
                  <td className={td}>
                    <Link href={`/admin/orders/${o.id}`} className="font-medium text-teal-700 hover:underline">#{o.id}</Link>
                  </td>
                  <td className={td}>{o.user?.name ?? "Guest"}</td>
                  <td className={`${td} whitespace-nowrap`}>{formatDate(o.created_at)}</td>
                  <td className={td}>{formatPrice(o.total)}</td>
                  <td className={td}><StatusBadge status={o.status} /></td>
                </tr>
              ))}
            </Table>
          )}
        </Card>

        <Card title="Top selling" subtitle="By units sold">
          {data.top_products.length === 0 ? (
            <p className="text-sm text-slate-500">No sales yet.</p>
          ) : (
            <ol className="space-y-3">
              {data.top_products.map((p, i) => (
                <li key={p.id} className="flex items-center gap-3">
                  <span className="w-4 text-center text-xs font-medium text-slate-400">{i + 1}</span>
                  <div className="overflow-hidden rounded-md bg-slate-100">
                    <ProductImage src={p.image_url} alt={p.name} className="h-10 w-10" />
                  </div>
                  <p className="flex-1 truncate text-sm text-slate-700">{p.name}</p>
                  <p className="text-sm font-semibold text-slate-900">{p.sold}</p>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>
    </div>
  );
}

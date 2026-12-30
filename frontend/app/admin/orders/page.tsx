"use client";

import Link from "next/link";
import { useState } from "react";
import { adminInput, AdminPage, Card, Pager, Table, td } from "@/components/admin/ui";
import { Loading } from "@/components/form";
import { StatusBadge } from "@/components/status-badge";
import { formatDate, formatPrice, Order, Paginated } from "@/lib/api";
import { useAdmin } from "@/lib/admin";
import { useFetch } from "@/lib/hooks";

const filters = ["all", "pending", "processing", "on_hold", "shipped", "delivered", "cancelled"];

export default function AdminOrders() {
  const { token } = useAdmin();
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const { data, loading, error } = useFetch<Paginated<Order> & { counts: Record<string, number> }>(
    `/admin/orders?page=${page}${status === "all" ? "" : `&status=${status}`}&search=${encodeURIComponent(search)}`,
    token
  );

  return (
    <AdminPage title="Orders" subtitle="Track orders and update their status.">
      <Card>
        <input type="search" aria-label="Search orders" placeholder="Search order number, name or email" value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }} className={`${adminInput} mb-3 max-w-sm`} />
        <div className="mb-4 flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => { setStatus(f); setPage(1); }}
              className={`rounded-full px-4 py-1.5 text-sm font-medium capitalize ${
                status === f ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {f === "pending" ? "new" : f.replace("_", " ")}
              {data && ` (${f === "all" ? Object.values(data.counts).reduce((a, b) => a + Number(b), 0) : data.counts[f] ?? 0})`}
            </button>
          ))}
        </div>

        {loading ? (
          <Loading />
        ) : error ? (
          <p className="text-sm text-red-600">{error}</p>
        ) : data && data.data.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">No orders in this view.</p>
        ) : (
          data && (
            <>
              <Table head={["Order", "Customer", "Date", "Items", "Total", "Payment", "Status", ""]}>
                {data.data.map((o) => (
                  <tr key={o.id}>
                    <td className={`${td} font-medium`}>#{o.id}</td>
                    <td className={td}>{o.user?.name ?? "Guest"}</td>
                    <td className={`${td} whitespace-nowrap`}>{formatDate(o.created_at)}</td>
                    <td className={td}>{o.items_count ?? 0}</td>
                    <td className={td}>{formatPrice(o.total)}</td>
                    <td className={td}><StatusBadge status={o.payment_status} /></td>
                    <td className={td}><StatusBadge status={o.status} /></td>
                    <td className={`${td} text-right`}><Link href={`/admin/orders/${o.id}`} className="font-medium text-teal-700 hover:underline">View</Link></td>
                  </tr>
                ))}
              </Table>
              <Pager page={data.current_page} last={data.last_page} total={data.total} onChange={setPage} />
            </>
          )
        )}
      </Card>
    </AdminPage>
  );
}

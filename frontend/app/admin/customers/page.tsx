"use client";

import { useState } from "react";
import { adminInput, adminOutlineBtn, AdminPage, Card, Pager, Table, td } from "@/components/admin/ui";
import { Loading } from "@/components/form";
import { formatDate, Paginated, User } from "@/lib/api";
import { useAdmin } from "@/lib/admin";
import { useFetch } from "@/lib/hooks";

export default function AdminCustomers() {
  const { token } = useAdmin();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");

  const { data, loading, error } = useFetch<Paginated<User>>(
    `/admin/customers?page=${page}&search=${encodeURIComponent(query)}`,
    token
  );

  return (
    <AdminPage title="Customers" subtitle="People who have created an account in your store.">
      <Card>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            setQuery(search);
          }}
          className="mb-4 flex gap-2"
        >
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email..." className={`${adminInput} max-w-xs`} />
          <button type="submit" className={adminOutlineBtn}>Search</button>
        </form>

        {loading ? (
          <Loading />
        ) : error ? (
          <p className="text-sm text-red-600">{error}</p>
        ) : data && data.data.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">No customers found.</p>
        ) : (
          data && (
            <>
              <Table head={["Name", "Email", "Phone", "Orders", "Joined"]}>
                {data.data.map((u) => (
                  <tr key={u.id}>
                    <td className={`${td} font-medium`}>{u.name}</td>
                    <td className={td}>{u.email}</td>
                    <td className={td}>{u.phone ?? "Not provided"}</td>
                    <td className={td}>{u.orders_count ?? 0}</td>
                    <td className={`${td} whitespace-nowrap`}>{u.created_at ? formatDate(u.created_at) : ""}</td>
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

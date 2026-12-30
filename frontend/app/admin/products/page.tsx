"use client";

import Link from "next/link";
import { useState } from "react";
import { useConfirm } from "@/components/confirm-dialog";
import { adminBtn, adminInput, adminOutlineBtn, AdminPage, Card, Pager, Table, td } from "@/components/admin/ui";
import { Loading } from "@/components/form";
import { ProductImage } from "@/components/product-image";
import { StatusBadge } from "@/components/status-badge";
import { api, errorMessage, formatPrice, Paginated, Product } from "@/lib/api";
import { useAdmin } from "@/lib/admin";
import { useFetch } from "@/lib/hooks";

export default function AdminProducts() {
  const { token } = useAdmin();
  const confirm = useConfirm();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");

  const { data, loading, error, reload } = useFetch<Paginated<Product>>(
    `/admin/products?page=${page}&search=${encodeURIComponent(query)}`,
    token
  );

  const remove = async (p: Product) => {
    const ok = await confirm({
      title: `Delete "${p.name}"?`,
      message: "The product will be removed from the store. This cannot be undone.",
      confirmLabel: "Delete product",
      danger: true,
    });
    if (!ok) return;
    setMessage("");
    try {
      await api(`/admin/products/${p.id}`, { method: "DELETE", token });
      reload();
    } catch (e) {
      setMessage(errorMessage(e));
    }
  };

  return (
    <AdminPage
      title="Products"
      subtitle="Add, edit and hide the products in your store."
      actions={<Link href="/admin/products/new" className={adminBtn}>Add product</Link>}
    >
      <Card>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            setQuery(search);
          }}
          className="mb-4 flex gap-2"
        >
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name..." className={`${adminInput} max-w-xs`} />
          <button type="submit" className={adminOutlineBtn}>Search</button>
        </form>

        {message && <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{message}</p>}

        {loading ? (
          <Loading />
        ) : error ? (
          <p className="text-sm text-red-600">{error}</p>
        ) : data && data.data.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">No products found.</p>
        ) : (
          data && (
            <>
              <Table head={["Product", "Category", "Price", "Stock", "Status", ""]}>
                {data.data.map((p) => (
                  <tr key={p.id}>
                    <td className={td}>
                      <div className="flex items-center gap-3">
                        <div className="overflow-hidden rounded bg-slate-100"><ProductImage src={p.image_url} alt={p.name} className="h-10 w-10" /></div>
                        <span className="font-medium">{p.name}</span>
                      </div>
                    </td>
                    <td className={td}>{p.category?.name ?? "None"}</td>
                    <td className={td}>{formatPrice(p.price)}</td>
                    <td className={`${td} ${p.stock <= 5 ? "font-semibold text-amber-600" : ""}`}>{p.stock}</td>
                    <td className={td}><StatusBadge status={p.is_active ? "active" : "inactive"} /></td>
                    <td className={`${td} whitespace-nowrap text-right`}>
                      <Link href={`/admin/products/${p.id}`} className="mr-4 font-medium text-teal-700 hover:underline">Edit</Link>
                      <button type="button" onClick={() => remove(p)} className="font-medium text-red-600 hover:underline">Delete</button>
                    </td>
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

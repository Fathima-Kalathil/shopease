"use client";

import { useState } from "react";
import { adminBtn, adminInput, AdminPage, Card, Pager, Table, td } from "@/components/admin/ui";
import { ErrorNote, Loading } from "@/components/form";
import { api, errorMessage, Paginated } from "@/lib/api";
import { useAdmin } from "@/lib/admin";
import { useFetch } from "@/lib/hooks";

type Row = { id: number; name: string; stock: number };
const filters = [["all", "All"], ["low", "Low stock"], ["out", "Out of stock"]] as const;

export default function Inventory() {
  const { token } = useAdmin();
  const [filter, setFilter] = useState<"all" | "low" | "out">("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [draft, setDraft] = useState<Record<number, string>>({});
  const [saving, setSaving] = useState(0);
  const [message, setMessage] = useState("");

  const { data, setData, loading, error } = useFetch<Paginated<Row> & { counts: Record<string, number> }>(
    `/admin/inventory?page=${page}&filter=${filter}&search=${encodeURIComponent(search)}`,
    token
  );

  const save = async (row: Row) => {
    setSaving(row.id);
    setMessage("");
    try {
      const saved = await api<Row>(`/admin/inventory/${row.id}`, { method: "PUT", token, body: { stock: Number(draft[row.id]) } });
      if (data) setData({ ...data, data: data.data.map((r) => (r.id === row.id ? saved : r)) });
      setDraft((d) => Object.fromEntries(Object.entries(d).filter(([id]) => Number(id) !== row.id)));
      setMessage(`Saved stock for ${saved.name}.`);
    } catch (e) {
      setMessage(errorMessage(e));
    } finally {
      setSaving(0);
    }
  };

  return (
    <AdminPage title="Inventory" subtitle="Set stock for each product. Low stock means 5 units or fewer.">
      <Card>
        <input type="search" aria-label="Search products" placeholder="Search product name" value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }} className={`${adminInput} mb-3 max-w-sm`} />
        <div className="mb-4 flex flex-wrap gap-2">
          {filters.map(([key, label]) => (
            <button key={key} type="button" onClick={() => { setFilter(key); setPage(1); }}
              className={`rounded-full px-4 py-1.5 text-sm font-medium ${filter === key ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}>
              {label}{data && ` (${data.counts[key]})`}
            </button>
          ))}
        </div>
        <ErrorNote message={error || ""} />
        {message && <p role="status" className="mb-3 text-sm text-slate-700">{message}</p>}
        {loading ? <Loading /> : data && data.data.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">No products in this view.</p>
        ) : data && (
          <>
            <Table head={["Product", "Status", "Stock", ""]}>
              {data.data.map((row) => (
                <tr key={row.id}>
                  <td className={`${td} font-medium`}>{row.name}</td>
                  <td className={td}>{row.stock <= 0 ? "Out of stock" : row.stock <= 5 ? "Low stock" : "In stock"}</td>
                  <td className={td}>
                    <input type="number" min={0} aria-label={`Stock for ${row.name}`} value={draft[row.id] ?? row.stock}
                      onChange={(e) => setDraft({ ...draft, [row.id]: e.target.value })} className={`${adminInput} max-w-28`} />
                  </td>
                  <td className={`${td} text-right`}>
                    <button type="button" className={adminBtn} onClick={() => save(row)}
                      disabled={saving === row.id || !draft[row.id] || Number(draft[row.id]) === row.stock}>Save</button>
                  </td>
                </tr>
              ))}
            </Table>
            <Pager page={data.current_page} last={data.last_page} total={data.total} onChange={setPage} />
          </>
        )}
      </Card>
    </AdminPage>
  );
}

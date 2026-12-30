"use client";

import { useState } from "react";
import { useConfirm } from "@/components/confirm-dialog";
import { adminBtn, adminInput, adminOutlineBtn, AdminPage, Card, Table, td } from "@/components/admin/ui";
import { ErrorNote, Loading } from "@/components/form";
import { api, Category, errorMessage } from "@/lib/api";
import { useAdmin } from "@/lib/admin";
import { useFetch } from "@/lib/hooks";

export default function AdminCategories() {
  const { token } = useAdmin();
  const confirm = useConfirm();
  const { data, loading, error, reload } = useFetch<Category[]>("/admin/categories", token);
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [message, setMessage] = useState("");

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    try {
      await api("/admin/categories", { method: "POST", token, body: { name } });
      setName("");
      reload();
    } catch (err) {
      setMessage(errorMessage(err));
    }
  };

  const saveEdit = async (id: number) => {
    setMessage("");
    try {
      await api(`/admin/categories/${id}`, { method: "PUT", token, body: { name: editName } });
      setEditingId(null);
      reload();
    } catch (err) {
      setMessage(errorMessage(err));
    }
  };

  const remove = async (c: Category) => {
    const ok = await confirm({
      title: `Delete "${c.name}"?`,
      message: "Its products will stay in the store without a category.",
      confirmLabel: "Delete category",
      danger: true,
    });
    if (!ok) return;
    setMessage("");
    try {
      await api(`/admin/categories/${c.id}`, { method: "DELETE", token });
      reload();
    } catch (err) {
      setMessage(errorMessage(err));
    }
  };

  return (
    <AdminPage title="Categories" subtitle="Group your products so customers can browse them.">
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card>
          <ErrorNote message={message} />
          {loading ? (
            <Loading />
          ) : error ? (
            <p className="text-sm text-red-600">{error}</p>
          ) : (
            <Table head={["Name", "Products", ""]}>
              {data?.map((c) => (
                <tr key={c.id}>
                  <td className={td}>
                    {editingId === c.id ? (
                      <input autoFocus value={editName} onChange={(e) => setEditName(e.target.value)} className={`${adminInput} max-w-xs`} />
                    ) : (
                      <span className="font-medium">{c.name}</span>
                    )}
                  </td>
                  <td className={td}>{c.products_count ?? 0}</td>
                  <td className={`${td} whitespace-nowrap text-right`}>
                    {editingId === c.id ? (
                      <>
                        <button type="button" onClick={() => saveEdit(c.id)} className="mr-4 font-medium text-teal-700 hover:underline">Save</button>
                        <button type="button" onClick={() => setEditingId(null)} className="font-medium text-slate-600 hover:underline">Cancel</button>
                      </>
                    ) : (
                      <>
                        <button type="button" onClick={() => { setEditingId(c.id); setEditName(c.name); }} className="mr-4 font-medium text-teal-700 hover:underline">Rename</button>
                        <button type="button" onClick={() => remove(c)} className="font-medium text-red-600 hover:underline">Delete</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </Table>
          )}
        </Card>

        <Card title="Add category">
          <form onSubmit={add} className="space-y-3">
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Category name" className={adminInput} />
            <button type="submit" className={`${adminBtn} w-full`}>Add category</button>
          </form>
          <p className="mt-3 text-xs text-slate-500">Names must be unique.</p>
          <button type="button" onClick={reload} className={`${adminOutlineBtn} mt-4 w-full`}>Refresh list</button>
        </Card>
      </div>
    </AdminPage>
  );
}

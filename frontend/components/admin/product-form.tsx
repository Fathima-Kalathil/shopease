"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { adminBtn, adminInput, adminOutlineBtn, Card } from "@/components/admin/ui";
import { ErrorNote } from "@/components/form";
import { ProductImage } from "@/components/product-image";
import { api, Category, errorMessage, Product } from "@/lib/api";
import { useAdmin } from "@/lib/admin";
import { useFetch } from "@/lib/hooks";

function Label({ text, children }: { text: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{text}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}

export function ProductForm({ product }: { product?: Product }) {
  const { token } = useAdmin();
  const router = useRouter();
  const { data: categories } = useFetch<Category[]>("/admin/categories", token);

  const [name, setName] = useState(product?.name ?? "");
  const [categoryId, setCategoryId] = useState(product?.category_id ? String(product.category_id) : "");
  const [price, setPrice] = useState(product?.price ?? "");
  const [comparePrice, setComparePrice] = useState(product?.compare_price ?? "");
  const [stock, setStock] = useState(product ? String(product.stock) : "0");
  const [imageUrl, setImageUrl] = useState(product?.image_url ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [active, setActive] = useState(product?.is_active ?? true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await api(product ? `/admin/products/${product.id}` : "/admin/products", {
        method: product ? "PUT" : "POST",
        token,
        body: {
          name,
          category_id: categoryId ? Number(categoryId) : null,
          description: description || null,
          price: Number(price),
          compare_price: comparePrice === "" ? null : Number(comparePrice),
          stock: Number(stock),
          image_url: imageUrl || null,
          is_active: active,
        },
      });
      router.push("/admin/products");
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <Card title="Product details">
        <div className="space-y-4">
          <Label text="Name"><input required value={name} onChange={(e) => setName(e.target.value)} className={adminInput} /></Label>
          <Label text="Description">
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={5} className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-700" />
          </Label>
          <div className="grid gap-4 sm:grid-cols-3">
            <Label text="Price"><input required type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className={adminInput} /></Label>
            <Label text="Compare-at price"><input type="number" min="0" step="0.01" value={comparePrice} onChange={(e) => setComparePrice(e.target.value)} placeholder="Optional" className={adminInput} /></Label>
            <Label text="Stock"><input required type="number" min="0" step="1" value={stock} onChange={(e) => setStock(e.target.value)} className={adminInput} /></Label>
          </div>
        </div>
      </Card>

      <div className="space-y-6">
        <Card title="Organisation">
          <div className="space-y-4">
            <Label text="Category">
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={adminInput}>
                <option value="">No category</option>
                {categories?.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
              </select>
            </Label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="h-4 w-4" />
              Visible in the store
            </label>
          </div>
        </Card>

        <Card title="Image">
          <div className="space-y-3">
            <div className="overflow-hidden rounded-md bg-slate-100">
              <ProductImage key={imageUrl} src={imageUrl || null} alt="Preview" className="aspect-square w-full" />
            </div>
            <Label text="Image URL"><input type="url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." className={adminInput} /></Label>
          </div>
        </Card>
      </div>

      <div className="space-y-3 lg:col-span-2">
        <ErrorNote message={error} />
        <div className="flex gap-3">
          <button type="submit" disabled={saving} className={adminBtn}>{saving ? "Saving..." : product ? "Save changes" : "Create product"}</button>
          <Link href="/admin/products" className={adminOutlineBtn}>Cancel</Link>
        </div>
      </div>
    </form>
  );
}

"use client";

import { useParams } from "next/navigation";
import { AdminPage } from "@/components/admin/ui";
import { ProductForm } from "@/components/admin/product-form";
import { Loading } from "@/components/form";
import { Product } from "@/lib/api";
import { useAdmin } from "@/lib/admin";
import { useFetch } from "@/lib/hooks";

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const { token } = useAdmin();
  const { data: product, loading, error } = useFetch<Product>(`/admin/products/${id}`, token);

  return (
    <AdminPage title="Edit product">
      {loading ? <Loading /> : error || !product ? <p className="text-sm text-red-600">{error || "Product not found."}</p> : <ProductForm product={product} />}
    </AdminPage>
  );
}

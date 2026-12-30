"use client";

import { AdminPage } from "@/components/admin/ui";
import { ProductForm } from "@/components/admin/product-form";

export default function NewProductPage() {
  return (
    <AdminPage title="Add product" subtitle="New products appear in the store as soon as they are saved.">
      <ProductForm />
    </AdminPage>
  );
}

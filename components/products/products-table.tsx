"use client";

import { Button } from "@/components/ui";
import Link from "next/link";
import { Plus } from "lucide-react";
import { RecordsPageHeader } from "@/components/records/records-table";
import { ProductsDataTable } from "./products-data-table";
import { fetchProducts, productErrorMessage } from "@/lib/products/api";
import { fetchProductCategories } from "@/lib/products/classifications";
import { useServerData } from "@/hooks/use-server-data";

async function loadProducts(signal?: AbortSignal) {
  const [products, categories] = await Promise.all([
    fetchProducts(signal),
    fetchProductCategories(signal),
  ]);
  return { products, categories };
}

export function ProductsTable() {
  const { state, refresh } = useServerData(loadProducts);

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <RecordsPageHeader title="Products" description="Browse product inventory, categories, stock, and pricing." sample={false} />
        <div className="flex gap-2">
          <Button variant="outline" disabled={state.status === "loading"} onClick={refresh}>Refresh</Button>
          <Button nativeButton={false} render={<Link href="/products/new" />}><Plus />Add product</Button>
        </div>
      </div>
      <ProductsDataTable products={state.status === "success" ? state.data.products : []} categories={state.status === "success" ? state.data.categories : []} error={state.status === "error" ? productErrorMessage(state.error) : ""} loading={state.status === "loading"} onRetry={refresh} />
    </div>
  );
}

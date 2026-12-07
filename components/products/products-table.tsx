"use client";

import { Button } from "@/components/ui";
import Link from "next/link";
import { Plus } from "lucide-react";
import { RecordsPageHeader } from "@/components/records/records-table";
import { ProductsDataTable } from "./products-data-table";
import { fetchProducts, productErrorMessage } from "@/lib/products/api";
import { useServerData } from "@/hooks/use-server-data";

export function ProductsTable() {
  const { state, refresh } = useServerData(fetchProducts);

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <RecordsPageHeader title="Products" description="Browse product inventory, categories, stock, and pricing." sample={false} />
        <div className="flex gap-2">
          <Button variant="outline" disabled={state.status === "loading"} onClick={refresh}>Refresh</Button>
          <Button nativeButton={false} render={<Link href="/products/new" />}><Plus />Add product</Button>
        </div>
      </div>
      <ProductsDataTable products={state.status === "success" ? state.data : []} error={state.status === "error" ? productErrorMessage(state.error) : ""} loading={state.status === "loading"} onRetry={refresh} />
    </div>
  );
}

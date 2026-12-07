"use client";

import { Button } from "@/components/ui";
import Link from "next/link";
import { Plus } from "lucide-react";
import { RecordsPageHeader } from "@/components/records/records-table";
import { CategoriesDataTable } from "./categories-data-table";
import { fetchProductCategories, fetchProductTypes } from "@/lib/products/classifications";
import { productErrorMessage } from "@/lib/products/api";
import { useServerData } from "@/hooks/use-server-data";

export function CategoriesTable() {
  const categories = useServerData(fetchProductCategories);
  const types = useServerData(fetchProductTypes);
  const loading = categories.state.status === "loading" || types.state.status === "loading";
  const error = categories.state.status === "error" ? productErrorMessage(categories.state.error)
    : types.state.status === "error" ? "Product-type counts couldn’t be loaded. Please try again." : "";
  function refresh() {
    categories.refresh();
    types.refresh();
  }

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <RecordsPageHeader title="Categories" description="Manage categories and the product types within each category." sample={false} />
        <div className="flex gap-2">
          <Button variant="outline" disabled={loading} onClick={refresh}>Refresh</Button>
          <Button nativeButton={false} render={<Link href="/categories/new" />}><Plus />Add category</Button>
        </div>
      </div>
      <CategoriesDataTable rows={categories.state.status === "success" ? categories.state.data : []} types={types.state.status === "success" ? types.state.data : []} error={error} typesAvailable={types.state.status === "success"} loading={loading} onRetry={refresh} />
    </div>
  );
}

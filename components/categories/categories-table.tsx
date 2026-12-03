import { Button } from "@/components/ui";
import Link from "next/link";
import { Plus } from "lucide-react";
import { RecordsPageHeader } from "@/components/records/records-table";
import { CategoriesDataTable } from "./categories-data-table";
import { fetchProductCategories, fetchProductTypes } from "@/lib/products/classifications";
import { productErrorMessage } from "@/lib/products/api";

export async function CategoriesTable() {
  const [categories, types] = await Promise.allSettled([fetchProductCategories(), fetchProductTypes()]);
  const error = categories.status === "rejected" ? productErrorMessage(categories.reason)
    : types.status === "rejected" ? "Categories are available, but product-type counts couldn’t be loaded. Please try again." : "";

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <RecordsPageHeader title="Categories" description="Manage categories and the product types within each category." sample={false} />
        <Button nativeButton={false} render={<Link href="/categories/new" />}><Plus />Add category</Button>
      </div>
      <CategoriesDataTable rows={categories.status === "fulfilled" ? categories.value : []} types={types.status === "fulfilled" ? types.value : []} error={error} typesAvailable={types.status === "fulfilled"} />
    </div>
  );
}

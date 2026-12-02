import { Button } from "@/components/ui";
import Link from "next/link";
import { Plus } from "lucide-react";
import { RecordsPageHeader } from "@/components/records/records-table";
import { ProductsDataTable } from "./products-data-table";
import { fetchProducts, productErrorMessage } from "@/lib/products/api";

export async function ProductsTable() {
  let products: Awaited<ReturnType<typeof fetchProducts>> = [];
  let error = "";
  try {
    products = await fetchProducts();
  } catch (cause) {
    error = productErrorMessage(cause);
  }

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <RecordsPageHeader title="Products" description="Browse product inventory, categories, stock, and pricing." sample={false} />
        <Button nativeButton={false} render={<Link href="/products/new" />}><Plus />Add product</Button>
      </div>
      <ProductsDataTable products={products} error={error} />
    </div>
  );
}

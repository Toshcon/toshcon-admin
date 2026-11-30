"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createColumnHelper } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { RecordsPageHeader, RecordsTable, type RecordFilter } from "@/components/records/records-table";
import type { RecordTableFeatures } from "@/components/records/table-features";
import { formatPrice, formatRecordDate } from "@/lib/records/format";
import { fetchProducts, productErrorMessage } from "@/lib/products/api";
import type { ProductDetails } from "@/types/products";

const column = createColumnHelper<RecordTableFeatures, ProductDetails>();
const columns = column.columns([
  column.accessor("name", {
    header: "Product",
    cell: ({ row }) => <div className="space-y-1"><p className="font-medium">{row.original.name}</p><p className="text-xs text-muted-foreground">{row.original.sku ?? "No SKU"}</p></div>,
  }),
  column.accessor("zId", {
    header: "Zoho ID",
    cell: ({ getValue }) => <span className="text-muted-foreground">{getValue() || "—"}</span>,
  }),
  column.accessor((product) => `${product.categoryName} ${product.productTypeName}`, {
    id: "category",
    header: "Category / type",
    cell: ({ row }) => <div className="space-y-1"><p>{row.original.categoryName}</p><p className="text-xs text-muted-foreground">{row.original.productTypeName}</p></div>,
  }),
  column.accessor("stockQuantity", {
    header: "Stock",
    sortFn: "basic",
    cell: ({ getValue }) => getValue() === 0 ? <Badge variant="destructive">Out of stock</Badge> : <span className="tabular-nums">{getValue()}</span>,
  }),
  column.accessor((product) => Number(product.unitPrice), {
    id: "unitPrice",
    header: "Unit price (INR)",
    sortFn: "basic",
    cell: ({ getValue }) => <span className="tabular-nums">{formatPrice(getValue())}</span>,
  }),
  column.accessor("isActive", {
    header: "Status",
    sortFn: "basic",
    cell: ({ getValue }) => <Badge variant={getValue() ? "default" : "outline"}>{getValue() ? "Active" : "Inactive"}</Badge>,
  }),
  column.accessor("createdAt", { header: "Created", cell: ({ getValue }) => formatRecordDate(getValue()) }),
  column.display({ id: "actions", header: "Actions", cell: ({ row }) => (
    <Button nativeButton={false} variant="outline" size="sm" render={<Link href={`/products/${row.original.id}/edit`} />} aria-label={`Edit product ${row.original.name}`}>
      Edit
    </Button>
  ) }),
]);

function productFilters(products: ProductDetails[]): RecordFilter<ProductDetails>[] {
  return [
    { id: "category", label: "Product category", allLabel: "All categories", options: [...new Set(products.map((product) => product.categoryName))].sort().map((name) => ({ value: name, label: name })), matches: (product, value) => product.categoryName === value },
    { id: "status", label: "Product status", allLabel: "All statuses", options: [{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }], matches: (product, value) => product.isActive === (value === "active") },
    { id: "stock", label: "Product stock", allLabel: "All stock levels", options: [{ value: "in_stock", label: "In stock" }, { value: "out_of_stock", label: "Out of stock" }], matches: (product, value) => (product.stockQuantity > 0) === (value === "in_stock") },
  ];
}

function searchText(product: ProductDetails) {
  return [product.name, product.sku, product.slug, product.description, product.categoryName, product.productTypeName].join(" ");
}

export function ProductsTable() {
  const [products, setProducts] = useState<ProductDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    function load() {
      fetchProducts(controller.signal)
        .then((data) => { if (!controller.signal.aborted) { setProducts(data); setError(""); } })
        .catch((error) => { if (!controller.signal.aborted) setError(productErrorMessage(error)); })
        .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    }
    load();
    window.addEventListener("focus", load);
    return () => { controller.abort(); window.removeEventListener("focus", load); };
  }, [attempt]);

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <RecordsPageHeader title="Products" description="Browse product inventory, categories, stock, and pricing." sample={false} />
        <div className="flex flex-wrap gap-2">
          <Button nativeButton={false} render={<Link href="/products/new" />}><Plus />Add product</Button>
        </div>
      </div>
      <RecordsTable data={products} columns={columns} entityName="products" searchPlaceholder="Search names, SKU, category…" searchText={searchText} filters={productFilters(products)} loading={loading} error={error} onRetry={() => { setLoading(true); setAttempt((value) => value + 1); }} />
    </div>
  );
}

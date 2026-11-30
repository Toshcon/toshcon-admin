"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useProducts } from "@/components/products/product-session";
import { createColumnHelper } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { RecordsPageHeader, RecordsTable, type RecordFilter } from "@/components/records/records-table";
import type { RecordTableFeatures } from "@/components/records/table-features";
import { formatPrice, formatRecordDate } from "@/lib/records/format";
import { mockProducts } from "@/lib/records/mock-data";
import type { ProductRecord } from "@/types/records";

const column = createColumnHelper<RecordTableFeatures, ProductRecord>();
const columns = column.columns([
  column.accessor("name", {
    header: "Product",
    cell: ({ row }) => <div className="space-y-1"><p className="font-medium">{row.original.name}</p><p className="text-xs text-muted-foreground">{row.original.sku ?? "No SKU"}</p></div>,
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
  column.accessor((product) => Number(product.prices.find((price) => price.userType === "normal")?.price ?? 0), {
    id: "normalPrice",
    header: "Normal price (INR)",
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

const filters: RecordFilter<ProductRecord>[] = [
  { id: "category", label: "Product category", allLabel: "All categories", options: [...new Set(mockProducts.map((product) => product.categoryName))].sort().map((name) => ({ value: name, label: name })), matches: (product, value) => product.categoryName === value },
  { id: "status", label: "Product status", allLabel: "All statuses", options: [{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }], matches: (product, value) => product.isActive === (value === "active") },
  { id: "stock", label: "Product stock", allLabel: "All stock levels", options: [{ value: "in_stock", label: "In stock" }, { value: "out_of_stock", label: "Out of stock" }], matches: (product, value) => (product.stockQuantity > 0) === (value === "in_stock") },
];

function searchText(product: ProductRecord) {
  return [product.name, product.sku, product.slug, product.description, product.categoryName, product.productTypeName].join(" ");
}

export function ProductsTable() {
  const products = useProducts();

  return (
    <div className="min-w-0 space-y-6">
      <RecordsPageHeader title="Products" description="Browse product inventory, categories, stock, and customer-specific prices." />
      <RecordsTable data={products} columns={columns} entityName="products" searchPlaceholder="Search names, SKU, category…" searchText={searchText} filters={filters} />
    </div>
  );
}

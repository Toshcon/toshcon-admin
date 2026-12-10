"use client";

import { Button, Badge } from "@/components/ui";
import Link from "next/link";
import { createColumnHelper } from "@tanstack/react-table";
import { RecordsTable, type RecordFieldFilter } from "@/components/records/records-table";
import type { RecordTableFeatures } from "@/components/records/table-features";
import { formatPrice, formatRecordDate } from "@/lib/records/format";
import type { ProductDetails } from "@/types/products";
import type { ProductCategoryRecord } from "@/types/product-classifications";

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

function textFilter(id: "name" | "id" | "zId" | "sku" | "productCode" | "hsnCode", label: string): RecordFieldFilter<ProductDetails> {
  return {
    id,
    label,
    placeholder: `Search ${label.toLowerCase()}…`,
    matches: (product, value) => (product[id] ?? "").toLowerCase().includes(value.trim().toLowerCase()),
  };
}

function productFilters(categories: ProductCategoryRecord[]): RecordFieldFilter<ProductDetails>[] {
  return [
    textFilter("name", "Product name"),
    textFilter("id", "Product ID"),
    textFilter("zId", "Zoho ID"),
    textFilter("sku", "SKU"),
    textFilter("productCode", "Product code"),
    textFilter("hsnCode", "HSN code"),
    {
      id: "category", label: "Category", placeholder: "All categories",
      options: [...categories].sort((a, b) => a.name.localeCompare(b.name)).map((category) => ({ value: category.id, label: category.name })),
      matches: (product, value) => product.productCategoryId === value,
    },
    { id: "status", label: "Status", placeholder: "All statuses", options: [{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }], matches: (product, value) => product.isActive === (value === "active") },
    { id: "stock", label: "Stock", placeholder: "All stock levels", options: [{ value: "in_stock", label: "In stock" }, { value: "out_of_stock", label: "Out of stock" }], matches: (product, value) => (product.stockQuantity > 0) === (value === "in_stock") },
  ];
}

function searchText(product: ProductDetails) {
  return [product.name, product.sku, product.slug, product.description, product.categoryName, product.productTypeName].join(" ");
}

export function ProductsDataTable({ products, categories, error, loading, onRetry }: { products: ProductDetails[]; categories: ProductCategoryRecord[]; error: string; loading: boolean; onRetry: () => void }) {
  return <RecordsTable data={products} columns={columns} entityName="products" searchPlaceholder="Search products…" searchText={searchText} filters={[]} fieldFilters={productFilters(categories)} loading={loading} error={error} onRetry={onRetry} />;
}

"use client";

import { createColumnHelper } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RecordDetails, RecordFields } from "@/components/records/record-details";
import { RecordsPageHeader, RecordsTable, type RecordFilter } from "@/components/records/records-table";
import type { RecordTableFeatures } from "@/components/records/table-features";
import { customerTypeLabels, formatPrice, formatRecordDate } from "@/lib/records/format";
import { mockProducts } from "@/lib/records/mock-data";
import type { ProductRecord } from "@/types/records";

function ProductDetails({ product }: { product: ProductRecord }) {
  return (
    <RecordDetails title="Product details" description={product.name} triggerLabel={`View product ${product.name}`}>
      <RecordFields fields={[
        { label: "Product ID", value: product.id, wide: true },
        { label: "Name", value: product.name },
        { label: "SKU", value: product.sku },
        { label: "Slug", value: product.slug },
        { label: "Status", value: product.isActive ? "Active" : "Inactive" },
        { label: "Category", value: product.categoryName },
        { label: "Product type", value: product.productTypeName },
        { label: "Category ID", value: product.productCategoryId },
        { label: "Product type ID", value: product.productTypeId },
        { label: "Stock quantity", value: product.stockQuantity },
        { label: "Banner image", value: product.bannerImage ?? "Not set" },
        { label: "Description", value: product.description, wide: true },
        { label: "Created", value: formatRecordDate(product.createdAt) },
        { label: "Updated", value: formatRecordDate(product.updatedAt) },
      ]} />
      <div className="space-y-2">
        <h3 className="font-medium">Prices by customer type</h3>
        <Table>
          <TableCaption className="sr-only">Customer-specific product prices in INR</TableCaption>
          <TableHeader><TableRow><TableHead>Customer type</TableHead><TableHead className="text-right">Price (INR)</TableHead></TableRow></TableHeader>
          <TableBody>{product.prices.map((price) => <TableRow key={price.id}><TableCell>{customerTypeLabels[price.userType]}</TableCell><TableCell className="text-right tabular-nums">{formatPrice(price.price)}</TableCell></TableRow>)}</TableBody>
        </Table>
      </div>
    </RecordDetails>
  );
}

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
  column.display({ id: "actions", header: "Details", cell: ({ row }) => <ProductDetails product={row.original} /> }),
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
  return (
    <div className="min-w-0 space-y-6">
      <RecordsPageHeader title="Products" description="Browse product inventory, categories, stock, and customer-specific prices." />
      <RecordsTable data={mockProducts} columns={columns} entityName="products" searchPlaceholder="Search name, SKU, category…" searchText={searchText} filters={filters} />
    </div>
  );
}

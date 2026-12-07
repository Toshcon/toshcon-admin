"use client";

import { Badge, Button } from "@/components/ui";
import Link from "next/link";
import { createColumnHelper } from "@tanstack/react-table";
import { RecordsTable, type RecordFieldFilter } from "@/components/records/records-table";
import type { RecordTableFeatures } from "@/components/records/table-features";
import { formatRecordDate } from "@/lib/records/format";
import type { ProductCategoryRecord, ProductTypeRecord } from "@/types/product-classifications";

const column = createColumnHelper<RecordTableFeatures, ProductCategoryRecord>();
const filters: RecordFieldFilter<ProductCategoryRecord>[] = [
  {
    id: "category", label: "Category", placeholder: "Search category name…",
    matches: (row, value) => row.name.toLowerCase().includes(value.trim().toLowerCase()),
  },
  { id: "status", label: "Status", placeholder: "All statuses", options: [{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }], matches: (row, value) => row.isActive === (value === "active") },
];

export function CategoriesDataTable({ rows, types, error, typesAvailable, loading, onRetry }: {
  rows: ProductCategoryRecord[];
  types: ProductTypeRecord[];
  error: string;
  typesAvailable: boolean;
  loading: boolean;
  onRetry: () => void;
}) {
  const columns = column.columns([
    column.accessor("name", { header: "Category", cell: ({ row }) => (
      <Link href={`/categories/${row.original.id}/edit`} className="font-medium underline-offset-4 hover:underline">{row.original.name}</Link>
    ) }),
    column.accessor((row) => types.filter((type) => type.productCategoryId === row.id).length, { id: "typeCount", header: "Product types", sortFn: "basic", cell: ({ getValue }) => typesAvailable ? getValue() : "—" }),
    column.accessor("slug", { header: "Slug" }),
    column.accessor("isActive", { header: "Status", cell: ({ getValue }) => <Badge variant={getValue() ? "default" : "outline"}>{getValue() ? "Active" : "Inactive"}</Badge> }),
    column.accessor("sortOrder", { header: "Display order", sortFn: "basic" }),
    column.accessor("createdAt", { header: "Created", cell: ({ getValue }) => formatRecordDate(getValue()) }),
    column.display({ id: "actions", header: "Actions", cell: ({ row }) => (
      <Button nativeButton={false} variant="outline" size="sm" render={<Link href={`/categories/${row.original.id}/edit`} />}>Edit</Button>
    ) }),
  ]);

  return <RecordsTable data={rows} columns={columns} entityName="categories" searchPlaceholder="Search categories…" searchText={(row) => row.name} filters={[]} fieldFilters={filters} loading={loading} error={error} onRetry={onRetry} />;
}

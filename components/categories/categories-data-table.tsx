"use client";

import { Badge, Button } from "@/components/ui";
import Link from "next/link";
import { createColumnHelper } from "@tanstack/react-table";
import { RecordsTable, type RecordFilter } from "@/components/records/records-table";
import type { RecordTableFeatures } from "@/components/records/table-features";
import { useRouteRefresh } from "@/hooks/use-route-refresh";
import { formatRecordDate } from "@/lib/records/format";
import type { ProductCategoryRecord, ProductTypeRecord } from "@/types/product-classifications";

const column = createColumnHelper<RecordTableFeatures, ProductCategoryRecord>();
const filters: RecordFilter<ProductCategoryRecord>[] = [
  { id: "status", label: "Status", allLabel: "All statuses", options: [{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }], matches: (row, value) => row.isActive === (value === "active") },
];

export function CategoriesDataTable({ rows, types, error, typesAvailable }: {
  rows: ProductCategoryRecord[];
  types: ProductTypeRecord[];
  error: string;
  typesAvailable: boolean;
}) {
  const { refreshing, refresh } = useRouteRefresh();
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

  return <RecordsTable data={rows} columns={columns} entityName="categories" searchPlaceholder="Search categories…" searchText={(row) => [row.name, row.slug, row.description].join(" ")} filters={filters} loading={refreshing} error={error} onRetry={refresh} />;
}

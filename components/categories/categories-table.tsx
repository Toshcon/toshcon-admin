"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { createColumnHelper } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RecordsPageHeader, RecordsTable, type RecordFilter } from "@/components/records/records-table";
import type { RecordTableFeatures } from "@/components/records/table-features";
import { formatRecordDate } from "@/lib/records/format";
import { productErrorMessage } from "@/lib/products/api";
import { fetchProductCategories, fetchProductTypes } from "@/lib/products/classifications";
import type { ProductCategoryRecord, ProductTypeRecord } from "@/types/product-classifications";

const column = createColumnHelper<RecordTableFeatures, ProductCategoryRecord>();
const filters: RecordFilter<ProductCategoryRecord>[] = [
  { id: "status", label: "Status", allLabel: "All statuses", options: [{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }], matches: (row, value) => row.isActive === (value === "active") },
];

export function CategoriesTable({ initialRows, initialTypes, initialError = "", initialTypesAvailable = true }: {
  initialRows: ProductCategoryRecord[];
  initialTypes: ProductTypeRecord[];
  initialError?: string;
  initialTypesAvailable?: boolean;
}) {
  const [rows, setRows] = useState(initialRows);
  const [types, setTypes] = useState(initialTypes);
  const [typesAvailable, setTypesAvailable] = useState(initialTypesAvailable);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    function load() {
      Promise.allSettled([fetchProductCategories(controller.signal), fetchProductTypes(controller.signal)])
        .then(([categories, types]) => {
          if (controller.signal.aborted) return;
          if (categories.status === "fulfilled") setRows(categories.value);
          if (types.status === "fulfilled") { setTypes(types.value); setTypesAvailable(true); }
          setError(categories.status === "rejected" ? productErrorMessage(categories.reason) : types.status === "rejected" ? "Categories are available, but product-type counts couldn’t be refreshed. Please try again." : "");
          setLoading(false);
        });
    }
    load();
    window.addEventListener("focus", load);
    return () => { controller.abort(); window.removeEventListener("focus", load); };
  }, [attempt]);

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

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <RecordsPageHeader title="Categories" description="Manage categories and the product types within each category." sample={false} />
        <Button nativeButton={false} render={<Link href="/categories/new" />}><Plus />Add category</Button>
      </div>
      <RecordsTable data={rows} columns={columns} entityName="categories" searchPlaceholder="Search categories…" searchText={(row) => [row.name, row.slug, row.description].join(" ")} filters={filters} loading={loading} error={error} onRetry={() => { setLoading(true); setAttempt((value) => value + 1); }} />
    </div>
  );
}

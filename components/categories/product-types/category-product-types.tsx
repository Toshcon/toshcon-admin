"use client";

import { Badge, Button } from "@/components/ui";
import { useState } from "react";
import { useRouteRefresh } from "@/hooks/use-route-refresh";
import { Plus } from "lucide-react";
import { createColumnHelper } from "@tanstack/react-table";
import { RecordsTable } from "@/components/records/records-table";
import type { RecordTableFeatures } from "@/components/records/table-features";
import { formatRecordDate } from "@/lib/records/format";
import type { ProductCategoryRecord, ProductTypeRecord } from "@/types/product-classifications";
import { ProductTypeDialog } from "@/components/categories/product-types/product-type-dialog";

const column = createColumnHelper<RecordTableFeatures, ProductTypeRecord>();

export function CategoryProductTypes({ category, initialTypes = [], initialError = "" }: { category: ProductCategoryRecord; initialTypes?: ProductTypeRecord[]; initialError?: string }) {
  const { refreshing, refresh } = useRouteRefresh();
  const [editing, setEditing] = useState<ProductTypeRecord | "new" | null>(null);
  const [message, setMessage] = useState("");

  const columns = column.columns([
    column.accessor("name", { header: "Product type", cell: ({ getValue }) => <span className="font-medium">{getValue()}</span> }),
    column.accessor("slug", { header: "Slug" }),
    column.accessor("isActive", { header: "Status", cell: ({ getValue }) => <Badge variant={getValue() ? "default" : "outline"}>{getValue() ? "Active" : "Inactive"}</Badge> }),
    column.accessor("sortOrder", { header: "Display order", sortFn: "basic" }),
    column.accessor("createdAt", { header: "Created", cell: ({ getValue }) => formatRecordDate(getValue()) }),
    column.display({ id: "actions", header: "Actions", cell: ({ row }) => <Button type="button" variant="outline" size="sm" aria-label={`Edit ${row.original.name}`} onClick={() => setEditing(row.original)}>Edit</Button> }),
  ]);

  return (
    <section id="product-types" className="scroll-mt-24 space-y-4 border-t pt-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-base font-semibold">Product types <span className="ml-1 text-sm font-normal text-muted-foreground">({initialTypes.length})</span></h2>
          <p className="text-sm text-muted-foreground">Assigned to {category.name}</p>
        </div>
        <Button type="button" disabled={editing !== null} onClick={() => setEditing("new")}><Plus />Add product type</Button>
      </div>

      {message && <p role="status" className="text-sm text-muted-foreground">{message}</p>}
      {editing !== null && <ProductTypeDialog key={editing === "new" ? "new" : editing.id} category={category} record={editing === "new" ? null : editing} onClose={() => setEditing(null)} onSaved={() => {
        setEditing(null);
        setMessage("Product type saved.");
        refresh();
      }} />}
      <RecordsTable data={initialTypes} columns={columns} entityName="product types" searchPlaceholder="Search product types in this category…" searchText={(type) => `${type.name} ${type.slug} ${type.description ?? ""}`} filters={[]} loading={refreshing} error={initialError} onRetry={refresh} />
    </section>
  );
}

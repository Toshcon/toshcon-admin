"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ProductCategoryInput } from "@/types/product-classifications";
import { ProductTypeDialog } from "@/components/categories/product-types/product-type-dialog";

export function CategoryTypeDrafts({ categoryName, types, disabled, onChange }: {
  categoryName: string;
  types: ProductCategoryInput[];
  disabled: boolean;
  onChange: (types: ProductCategoryInput[]) => void;
}) {
  const [editing, setEditing] = useState<number | "new" | null>(null);

  return (
    <section className="space-y-4 border-t pt-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-base font-semibold">Product types <span className="ml-1 text-sm font-normal text-muted-foreground">({types.length})</span></h2>
          <p className="text-sm text-muted-foreground">Add the product types that belong to this category. They will be saved together.</p>
        </div>
        <Button type="button" disabled={disabled || types.length >= 100} onClick={() => setEditing("new")}><Plus />Add product type</Button>
      </div>
      {types.length ? (
        <ol className="divide-y rounded-lg border">
          {types.map((type, index) => (
            <li key={index} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{type.name}</p>
                <p className="truncate text-xs text-muted-foreground">{type.slug}</p>
              </div>
              <Badge variant={type.isActive ? "default" : "outline"}>{type.isActive ? "Active" : "Inactive"}</Badge>
              <div className="flex items-center gap-1">
                <Button type="button" variant="outline" size="sm" disabled={disabled} onClick={() => setEditing(index)}>Edit</Button>
                <Button type="button" variant="ghost" size="icon-sm" disabled={disabled} aria-label={`Remove ${type.name}`} onClick={() => onChange(types.filter((_, current) => current !== index))}><Trash2 /></Button>
              </div>
            </li>
          ))}
        </ol>
      ) : <p className="rounded-lg border bg-muted/20 px-4 py-6 text-center text-sm text-muted-foreground">No product types added yet.</p>}
      {editing !== null && <ProductTypeDialog
        key={editing}
        mode="draft"
        category={{ name: categoryName.trim() || "New category" }}
        record={editing === "new" ? null : types[editing] ?? null}
        existingSlugs={types.filter((_, index) => index !== editing).map((type) => type.slug.trim())}
        onClose={() => setEditing(null)}
        onSaved={(type) => {
          const draft = { ...type, name: type.name.trim(), slug: type.slug.trim() };
          onChange(editing === "new" ? [...types, draft] : types.map((current, index) => index === editing ? draft : current));
          setEditing(null);
        }}
      />}
    </section>
  );
}

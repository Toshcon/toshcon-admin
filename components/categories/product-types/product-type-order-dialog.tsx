"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";
import { Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui";
import { FormError } from "@/components/shared/form-fields";
import { fetchProductTypes, reorderProductTypes } from "@/lib/products/classifications";
import { productErrorMessage } from "@/lib/products/api";
import type { ProductCategoryRecord, ProductTypeRecord } from "@/types/product-classifications";

export function ProductTypeOrderDialog({ category, types, onClose, onSaved }: {
  category: ProductCategoryRecord;
  types: ProductTypeRecord[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [items, setItems] = useState(() => [...types]);
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const locked = useRef(false);

  async function reload() {
    if (locked.current) return;
    locked.current = true;
    setSaving(true);
    try {
      setItems(await fetchProductTypes(undefined, category.id));
      setError("");
      setMessage("Product types refreshed.");
      onSaved();
    } catch (cause) {
      setError(productErrorMessage(cause));
    } finally {
      locked.current = false;
      setSaving(false);
    }
  }

  async function move(id: string, targetIndex: number) {
    const from = items.findIndex((item) => item.id === id);
    if (locked.current || from < 0 || targetIndex < 0 || targetIndex >= items.length || from === targetIndex) return;
    const previous = items;
    const next = [...items];
    next.splice(targetIndex, 0, next.splice(from, 1)[0]);
    locked.current = true;
    setItems(next);
    setSaving(true);
    setError("");
    setMessage("");
    try {
      setItems(await reorderProductTypes(category.id, next.map((item) => item.id)));
      setMessage("Display order saved.");
      onSaved();
    } catch (cause) {
      setItems(previous);
      setError(productErrorMessage(cause));
    } finally {
      locked.current = false;
      setSaving(false);
    }
  }

  return <Dialog open onOpenChange={(open) => { if (!open && !locked.current) onClose(); }}>
    <DialogContent className="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>Arrange product types</DialogTitle>
        <DialogDescription>Drag the handles to set the display order for {category.name}. Changes save automatically. You can also use the arrow buttons.</DialogDescription>
      </DialogHeader>
      {error && <FormError message={error} onRetry={() => void reload()} retrying={saving} />}
      <ol aria-label="Product type display order" aria-busy={saving} className="max-h-[55vh] space-y-2 overflow-y-auto p-1">
        {items.map((type, index) => <li key={type.id}
          className={`flex items-center gap-3 rounded-lg border p-3 ${over === type.id ? "border-primary bg-muted" : ""} ${dragging === type.id ? "opacity-50" : ""}`}
          onDragOver={(event) => { if (dragging && !saving) { event.preventDefault(); event.dataTransfer.dropEffect = "move"; setOver(type.id); } }}
          onDrop={(event) => {
            event.preventDefault();
            if (dragging) void move(dragging, index);
            setDragging(null);
            setOver(null);
          }}>
          <Button type="button" variant="ghost" size="icon" className="shrink-0 cursor-grab active:cursor-grabbing" draggable={!saving} disabled={saving}
            aria-label={`Drag ${type.name} to reorder. Use up and down arrow keys to move.`}
            onDragStart={(event) => { if (locked.current) { event.preventDefault(); return; } event.dataTransfer.effectAllowed = "move"; event.dataTransfer.setData("text/plain", type.id); setDragging(type.id); }}
            onDragEnd={() => { setDragging(null); setOver(null); }}
            onKeyDown={(event) => { if (event.key === "ArrowUp" || event.key === "ArrowDown") { event.preventDefault(); void move(type.id, index + (event.key === "ArrowUp" ? -1 : 1)); } }}>
            <GripVertical />
          </Button>
          <span className="w-6 shrink-0 text-center text-sm tabular-nums text-muted-foreground">{index + 1}</span>
          <span className="min-w-0 flex-1 truncate text-sm font-medium">{type.name}</span>
          <div className="flex shrink-0 gap-1">
            <Button type="button" variant="ghost" size="icon" disabled={saving || index === 0} aria-label={`Move ${type.name} up`} onClick={() => void move(type.id, index - 1)}><ArrowUp /></Button>
            <Button type="button" variant="ghost" size="icon" disabled={saving || index === items.length - 1} aria-label={`Move ${type.name} down`} onClick={() => void move(type.id, index + 1)}><ArrowDown /></Button>
          </div>
        </li>)}
      </ol>
      <p role="status" className="text-sm text-muted-foreground">{saving ? "Saving display order…" : message || "First in this list appears first."}</p>
      <DialogFooter><Button type="button" disabled={saving} onClick={onClose}>Done</Button></DialogFooter>
    </DialogContent>
  </Dialog>;
}

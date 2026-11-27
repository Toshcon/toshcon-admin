"use client";

import { useEffect, useRef, useState, type Dispatch, type SetStateAction, type PointerEvent } from "react";
import { ArrowDown, ArrowUp, GripVertical, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ProductFile } from "./product-session";

export function ProductFiles({ kind, files, onChange, onLoadingChange }: {
  kind: "images" | "documents";
  files: ProductFile[];
  onChange: Dispatch<SetStateAction<ProductFile[]>>;
  onLoadingChange: (loading: boolean) => void;
}) {
  const draggedId = useRef<string | null>(null);
  const pointerDrag = useRef<{ id: string; pointerId: number; x: number; y: number; active: boolean; element: HTMLLIElement } | null>(null);
  const [imageDrag, setImageDrag] = useState<{ id: string; targetId: string | null; x: number; y: number } | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const images = kind === "images";
  const isImageDragging = imageDrag !== null;

  useEffect(() => {
    if (!isImageDragging) return;
    function cancelDrag(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      const drag = pointerDrag.current;
      pointerDrag.current = null;
      setImageDrag(null);
      if (drag?.element.hasPointerCapture(drag.pointerId)) drag.element.releasePointerCapture(drag.pointerId);
    }
    document.addEventListener("keydown", cancelDrag);
    return () => document.removeEventListener("keydown", cancelDrag);
  }, [isImageDragging]);

  function move(id: string, targetId: string) {
    if (id === targetId) return;
    onChange((current) => {
      const from = current.findIndex((file) => file.id === id);
      const to = current.findIndex((file) => file.id === targetId);
      if (from < 0 || to < 0) return current;
      const next = [...current];
      next.splice(to, 0, next.splice(from, 1)[0]);
      return next;
    });
    setAnnouncement("File order updated.");
  }

  function imageTarget(x: number, y: number) {
    const target = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-product-file]");
    return target?.dataset.fileKind === kind ? target.dataset.productFile ?? null : null;
  }

  function startImageDrag(event: PointerEvent<HTMLLIElement>, id: string) {
    if (!images || event.button !== 0 || !event.isPrimary) return;
    if ((event.target as Element).closest("button, a, input")) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    pointerDrag.current = { id, pointerId: event.pointerId, x: event.clientX, y: event.clientY, active: false, element: event.currentTarget };
  }

  function dragImage(event: PointerEvent<HTMLLIElement>) {
    const drag = pointerDrag.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (!drag.active && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 6) return;
    drag.active = true;
    const targetId = imageTarget(event.clientX, event.clientY);
    setImageDrag({ id: drag.id, targetId, x: event.clientX - drag.x, y: event.clientY - drag.y });
  }

  function finishImageDrag(event: PointerEvent<HTMLLIElement>, cancelled = false) {
    const drag = pointerDrag.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    pointerDrag.current = null;
    setImageDrag(null);
    if (!cancelled && drag.active) {
      const targetId = imageTarget(event.clientX, event.clientY);
      if (targetId) move(drag.id, targetId);
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }

  async function addFiles(selected: File[]) {
    if (!selected.length) return;
    setError("");
    const allowed = images ? /\.(png|jpe?g|webp|gif|avif)$/i : /\.(pdf|docx?|xlsx?|txt|csv)$/i;
    if (selected.some((file) => !allowed.test(file.name) || file.size > 10 * 1024 * 1024)) {
      setError(`Choose ${images ? "PNG, JPG, WebP, GIF, or AVIF images" : "PDF, Word, Excel, text, or CSV documents"} up to 10 MB each.`);
      return;
    }
    setLoading(true);
    onLoadingChange(true);
    try {
      const additions = await Promise.all(selected.map((file) => new Promise<ProductFile>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve({ id: crypto.randomUUID(), name: file.name, displayName: file.name.replace(/\.[^.]+$/, ""), url: String(reader.result) });
        reader.onerror = () => reject(new Error("File could not be read."));
        reader.readAsDataURL(file);
      })));
      onChange((current) => [...current, ...additions]);
      setAnnouncement(`${additions.length} file(s) added.`);
    } catch {
      setError("Could not read the selected files. Please try again.");
    } finally {
      setLoading(false);
      onLoadingChange(false);
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">{images ? "Drag a thumbnail to reorder, or use the arrow buttons." : "Drag the grip to reorder, or use the arrow buttons."} Files are previewed for this session.</p>
      <div className="max-w-sm space-y-2">
        <Label htmlFor={`upload-${kind}`}>Add {kind}</Label>
        <Input
          id={`upload-${kind}`}
          type="file"
          multiple
          accept={images ? ".png,.jpg,.jpeg,.webp,.gif,.avif" : ".pdf,.doc,.docx,.xls,.xlsx,.txt,.csv"}
          disabled={loading}
          className="h-auto py-2"
          onChange={(event) => {
            void addFiles(Array.from(event.target.files ?? []));
            event.target.value = "";
          }}
        />
        <p className="text-xs text-muted-foreground">{images ? "PNG, JPG, WebP, GIF, AVIF" : "PDF, Word, Excel, text, CSV"} · Up to 10 MB per file</p>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <p role="status" className={loading ? "text-sm text-muted-foreground" : "sr-only"}>{loading ? "Reading files…" : announcement}</p>
      {!files.length && <div className="rounded-lg border bg-muted/30 px-3 py-5 text-center text-sm text-muted-foreground">No {kind} added for this product.</div>}
      <ol className={images ? "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6" : "grid gap-2 lg:grid-cols-2"} aria-label={`Product ${kind}`}>
        {files.map((file, index) => (
          <li
            key={file.id}
            data-product-file={file.id}
            data-file-kind={kind}
            onPointerDown={(event) => startImageDrag(event, file.id)}
            onPointerMove={dragImage}
            onPointerUp={(event) => finishImageDrag(event)}
            onPointerCancel={(event) => finishImageDrag(event, true)}
            onLostPointerCapture={(event) => finishImageDrag(event, true)}
            style={imageDrag?.id === file.id ? { transform: `translate(${imageDrag.x}px, ${imageDrag.y}px)` } : undefined}
            className={images ? `min-w-0 select-none space-y-2 rounded-lg border bg-background p-2 transition-colors ${imageDrag?.id === file.id ? "pointer-events-none relative z-10 opacity-75" : ""} ${imageDrag?.targetId === file.id && imageDrag.id !== file.id ? "border-primary ring-2 ring-primary/20" : ""}` : "grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2 gap-y-2 rounded-lg border bg-background p-3"}
            onDragOver={(event) => {
              if (!images && draggedId.current) { event.preventDefault(); event.dataTransfer.dropEffect = "move"; }
            }}
            onDrop={(event) => {
              if (images) return;
              event.preventDefault();
              if (draggedId.current) move(draggedId.current, file.id);
              draggedId.current = null;
            }}
          >
            {!images && (
              <div className="row-span-2 self-start">
                <span
                  draggable
                  className="inline-flex cursor-grab rounded p-1 text-muted-foreground active:cursor-grabbing"
                  title={`Drag ${file.name} to reorder`}
                  onDragStart={(event) => {
                    draggedId.current = file.id;
                    event.dataTransfer.effectAllowed = "move";
                    event.dataTransfer.setData("text/plain", file.id);
                  }}
                  onDragEnd={() => { draggedId.current = null; }}
                >
                  <GripVertical className="size-4" />
                </span>
              </div>
            )}
            {images && (
              <div className="relative touch-none cursor-grab active:cursor-grabbing">
                {/* Local preview */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={file.url} alt={file.displayName} draggable={false} className="h-24 w-full rounded-md bg-muted/40 object-contain" />
                <span className="pointer-events-none absolute top-1.5 left-1.5 flex size-5 items-center justify-center rounded border bg-background/90 text-xs font-medium text-foreground tabular-nums" aria-label={`Position ${index + 1}`}>
                  {index + 1}
                </span>
              </div>
            )}
            <div className="min-w-0">
              <a href={file.url} download={file.name} title={file.name} className="block truncate text-sm font-medium underline-offset-4 hover:underline">{file.name}</a>
              {!images && <p className="mt-0.5 text-xs uppercase text-muted-foreground">{file.name.split(".").pop()} document</p>}
            </div>
            {!images && (
              <div className="col-start-2 min-w-0 space-y-1.5">
                <Label htmlFor={`display-${file.id}`} className="text-xs">Display Name</Label>
                <Input id={`display-${file.id}`} required pattern=".*\S.*" value={file.displayName} onChange={(event) => onChange((current) => current.map((item) => item.id === file.id ? { ...item, displayName: event.target.value } : item))} />
              </div>
            )}
            <div className={images ? "flex items-center justify-end gap-1" : "col-start-2 flex items-center justify-end gap-1"}>
              <Button type="button" variant="outline" size="icon-xs" disabled={index === 0} aria-label={`Move ${file.name} up`} onClick={() => move(file.id, files[index - 1].id)}><ArrowUp /></Button>
              <Button type="button" variant="outline" size="icon-xs" disabled={index === files.length - 1} aria-label={`Move ${file.name} down`} onClick={() => move(file.id, files[index + 1].id)}><ArrowDown /></Button>
              <Button type="button" variant="ghost" size="icon-xs" aria-label={`Remove ${file.name}`} onClick={() => onChange((current) => current.filter((item) => item.id !== file.id))}><Trash2 /></Button>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

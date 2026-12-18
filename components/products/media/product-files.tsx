"use client";

import { Button, Input, Label } from "@/components/ui";
import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
  type PointerEvent,
} from "react";
import { ArrowDown, ArrowUp, GripVertical, Trash2 } from "lucide-react";
import { UploadProgress, StorageImage } from "@/components/uploads/file-upload";
import type { ProductFile } from "@/types/products";
import {
  productFileUrl,
  uploadErrorMessage,
  uploadFileLimit,
  uploadProductFile,
} from "@/lib/uploads";

export function ProductFiles({
  kind,
  files,
  onChange,
  onLoadingChange,
}: {
  kind: "images" | "documents";
  files: ProductFile[];
  onChange: Dispatch<SetStateAction<ProductFile[]>>;
  onLoadingChange: (loading: boolean) => void;
}) {
  const pointerDrag = useRef<{
    id: string;
    pointerId: number;
    x: number;
    y: number;
    active: boolean;
    element: HTMLLIElement;
  } | null>(null);
  const [fileDrag, setFileDrag] = useState<{
    id: string;
    targetId: string | null;
    x: number;
    y: number;
  } | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const uploading = useRef(false);
  const [upload, setUpload] = useState<{
    fileName: string;
    progress: number;
    current: number;
    total: number;
  } | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const images = kind === "images";
  const isDragging = fileDrag !== null;

  useEffect(() => {
    if (!isDragging) return;
    function cancelDrag(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      const drag = pointerDrag.current;
      pointerDrag.current = null;
      setFileDrag(null);
      if (drag?.element.hasPointerCapture(drag.pointerId))
        drag.element.releasePointerCapture(drag.pointerId);
    }
    document.addEventListener("keydown", cancelDrag);
    return () => document.removeEventListener("keydown", cancelDrag);
  }, [isDragging]);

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

  function fileTarget(x: number, y: number) {
    const target = document
      .elementFromPoint(x, y)
      ?.closest<HTMLElement>("[data-product-file]");
    return target?.dataset.fileKind === kind
      ? (target.dataset.productFile ?? null)
      : null;
  }

  function startFileDrag(event: PointerEvent<HTMLLIElement>, id: string) {
    if (loading || event.button !== 0 || !event.isPrimary) return;
    const target = event.target as Element;
    if (
      images
        ? target.closest("button, a, input")
        : !target.closest("[data-document-drag-handle]")
    )
      return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    pointerDrag.current = {
      id,
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      active: false,
      element: event.currentTarget,
    };
  }

  function dragFile(event: PointerEvent<HTMLLIElement>) {
    const drag = pointerDrag.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (
      !drag.active &&
      Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 6
    )
      return;
    drag.active = true;
    const targetId = fileTarget(event.clientX, event.clientY);
    setFileDrag({
      id: drag.id,
      targetId,
      x: event.clientX - drag.x,
      y: event.clientY - drag.y,
    });
  }

  function finishFileDrag(
    event: PointerEvent<HTMLLIElement>,
    cancelled = false,
  ) {
    const drag = pointerDrag.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    pointerDrag.current = null;
    setFileDrag(null);
    if (!cancelled && drag.active) {
      const targetId = fileTarget(event.clientX, event.clientY);
      if (targetId) move(drag.id, targetId);
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
  }

  async function addFiles(selected: File[]) {
    if (!selected.length || uploading.current) return;
    setError("");
    if (files.length + selected.length > 100) {
      setError(`You can add up to 100 ${kind} per product.`);
      return;
    }
    const allowed = images
      ? /\.(png|jpe?g|webp|gif|avif)$/i
      : /\.(pdf|docx?|xlsx?|txt|csv)$/i;
    if (
      selected.some(
        (file) =>
          !allowed.test(file.name) ||
          file.size === 0 ||
          file.size > uploadFileLimit(file, kind),
      )
    ) {
      setError(
        images
          ? "Choose PNG, JPG, WebP, GIF, or AVIF images up to 20 MB each."
          : "Choose PDF, Word, Excel, text, or CSV documents up to 20 MB each.",
      );
      return;
    }
    uploading.current = true;
    setLoading(true);
    onLoadingChange(true);
    try {
      for (const [index, file] of selected.entries()) {
        setUpload({
          fileName: file.name,
          progress: 0,
          current: index + 1,
          total: selected.length,
        });
        const uploaded = await uploadProductFile(file, kind, (progress) =>
          setUpload((current) =>
            current ? { ...current, progress } : current,
          ),
        );
        const addition: ProductFile = {
          ...uploaded,
          id: crypto.randomUUID(),
          displayName: file.name.replace(/\.[^.]+$/, ""),
        };
        onChange((current) => [...current, addition]);
      }
      setAnnouncement(
        `${selected.length} file(s) uploaded. Save this tab to attach them to this product.`,
      );
    } catch (error) {
      setError(
        `${uploadErrorMessage(error)} Any files already uploaded have been kept in the list.`,
      );
    } finally {
      uploading.current = false;
      setUpload(null);
      setLoading(false);
      onLoadingChange(false);
    }
  }

  return (
    <fieldset disabled={loading} className="min-w-0 space-y-3">
      <p className="text-sm text-muted-foreground">
        {images
          ? "Drag a thumbnail to reorder, or use the arrow buttons."
          : "Drag the grip to reorder, or use the arrow buttons."}{" "}
        Files upload to storage before they are added.
      </p>
      <div className="max-w-sm space-y-2">
        <Label htmlFor={`upload-${kind}`}>Add {kind}</Label>
        <Input
          id={`upload-${kind}`}
          type="file"
          multiple
          accept={
            images
              ? ".png,.jpg,.jpeg,.webp,.gif,.avif"
              : ".pdf,.doc,.docx,.xls,.xlsx,.txt,.csv"
          }
          disabled={loading}
          className="h-auto py-2"
          onChange={(event) => {
            void addFiles(Array.from(event.target.files ?? []));
            event.target.value = "";
          }}
        />
        <p className="text-xs text-muted-foreground">
          {images
            ? "PNG, JPG, WebP, GIF, AVIF · Up to 20 MB per file"
            : "PDF, Word, Excel, text, CSV · Up to 20 MB per file"}
        </p>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <p role="status" className="sr-only">
        {announcement}
      </p>
      {upload && <UploadProgress {...upload} />}
      {!files.length && (
        <div className="rounded-lg border bg-muted/30 px-3 py-5 text-center text-sm text-muted-foreground">
          No {kind} added for this product.
        </div>
      )}
      <ol
        className={
          images
            ? "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6"
            : "space-y-2"
        }
        aria-label={`Product ${kind}`}
      >
        {files.map((file, index) => (
          <li
            key={file.id}
            data-product-file={file.id}
            data-file-kind={kind}
            onPointerDown={(event) => startFileDrag(event, file.id)}
            onPointerMove={dragFile}
            onPointerUp={(event) => finishFileDrag(event)}
            onPointerCancel={(event) => finishFileDrag(event, true)}
            onLostPointerCapture={(event) => finishFileDrag(event, true)}
            style={
              fileDrag?.id === file.id
                ? {
                    transform: `translate(${images ? fileDrag.x : 0}px, ${fileDrag.y}px)`,
                  }
                : undefined
            }
            className={`${images ? "min-w-0 select-none space-y-2 rounded-lg border bg-background p-2" : "grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-lg border bg-background p-3 sm:grid-cols-[auto_minmax(0,1fr)_minmax(12rem,1fr)_auto]"} transition-colors ${fileDrag?.id === file.id ? "pointer-events-none relative z-10 opacity-75" : ""} ${fileDrag?.targetId === file.id && fileDrag.id !== file.id ? "border-primary ring-2 ring-primary/20" : ""}`}
          >
            {!images && (
              <span
                data-document-drag-handle
                className="row-span-2 inline-flex touch-none cursor-grab items-center gap-1 rounded p-1 text-muted-foreground select-none active:cursor-grabbing sm:row-span-1"
                title={`Drag ${file.name} to reorder`}
              >
                <GripVertical className="size-4" />
              </span>
            )}
            {images && (
              <div className="relative touch-none cursor-grab active:cursor-grabbing">
                <StorageImage
                  src={productFileUrl(file.key)}
                  alt={file.displayName}
                  className="h-24 w-full rounded-md bg-muted/40"
                />
                <span
                  className="pointer-events-none absolute top-1.5 left-1.5 flex size-5 items-center justify-center rounded border bg-background/90 text-xs font-medium text-foreground tabular-nums"
                  aria-label={`Position ${index + 1}`}
                >
                  {index + 1}
                </span>
              </div>
            )}
            <div className="min-w-0">
              <a
                href={productFileUrl(file.key)}
                target="_blank"
                rel="noopener noreferrer"
                title={file.name}
                className="block truncate text-sm font-medium underline-offset-4 hover:underline"
              >
                {file.name}
              </a>
              {!images && (
                <p className="mt-0.5 text-xs uppercase text-muted-foreground">
                  {file.name.split(".").pop()} document
                </p>
              )}
            </div>
            {!images && (
              <div className="col-start-2 row-start-2 min-w-0 space-y-1.5 sm:col-start-3 sm:row-start-1">
                <Label htmlFor={`display-${file.id}`} className="text-xs">
                  Display Name
                </Label>
                <Input
                  id={`display-${file.id}`}
                  required
                  pattern=".*\S.*"
                  value={file.displayName}
                  onChange={(event) =>
                    onChange((current) =>
                      current.map((item) =>
                        item.id === file.id
                          ? { ...item, displayName: event.target.value }
                          : item,
                      ),
                    )
                  }
                />
              </div>
            )}
            <div
              className={
                images
                  ? "flex items-center justify-end gap-1"
                  : "col-start-3 row-start-1 row-span-2 flex items-center justify-end gap-1 sm:col-start-4 sm:row-span-1"
              }
            >
              <Button
                type="button"
                variant="outline"
                size="icon-xs"
                disabled={index === 0}
                aria-label={`Move ${file.name} up`}
                onClick={() => move(file.id, files[index - 1].id)}
              >
                <ArrowUp />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon-xs"
                disabled={index === files.length - 1}
                aria-label={`Move ${file.name} down`}
                onClick={() => move(file.id, files[index + 1].id)}
              >
                <ArrowDown />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={`Remove ${file.name}`}
                onClick={() =>
                  onChange((current) =>
                    current.filter((item) => item.id !== file.id),
                  )
                }
              >
                <Trash2 />
              </Button>
            </div>
          </li>
        ))}
      </ol>
    </fieldset>
  );
}

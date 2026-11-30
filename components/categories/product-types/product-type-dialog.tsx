"use client";

import { LoaderCircle } from "lucide-react";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createProductType, updateProductType } from "@/lib/products/classifications";
import { productErrorMessage } from "@/lib/products/api";
import { slugify } from "@/lib/products/slugify";
import type { ProductCategoryInput, ProductCategoryRecord, ProductTypeRecord } from "@/types/product-classifications";
import { BannerUpload } from "@/components/uploads/file-upload";
import { FormField } from "@/components/shared/form-fields";

const selectClass = "h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

type ProductTypeDialogProps = { onClose: () => void } & ({
  mode?: "saved";
  category: Pick<ProductCategoryRecord, "id" | "name">;
  record: ProductTypeRecord | null;
  onSaved: (type: ProductTypeRecord) => void;
} | {
  mode: "draft";
  category: Pick<ProductCategoryRecord, "name">;
  record: ProductCategoryInput | null;
  existingSlugs: string[];
  onSaved: (type: ProductCategoryInput) => void;
});

export function ProductTypeDialog(props: ProductTypeDialogProps) {
  const { category, record, onClose } = props;
  const [baseline] = useState<ProductCategoryInput>(() => ({
    name: record?.name ?? "", slug: record?.slug ?? "", description: record?.description ?? null,
    bannerImage: record?.bannerImage ?? null, sortOrder: record?.sortOrder ?? 0, isActive: record?.isActive ?? true,
  }));
  const [details, setDetails] = useState(baseline);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const submitLock = useRef(false);
  const dirty = JSON.stringify(details) !== JSON.stringify(baseline);
  const busy = saving || uploading;

  useEffect(() => {
    if (!dirty && !busy) return;
    function beforeUnload(event: BeforeUnloadEvent) { event.preventDefault(); }
    window.addEventListener("beforeunload", beforeUnload);
    return () => window.removeEventListener("beforeunload", beforeUnload);
  }, [dirty, busy]);

  function close() {
    if (busy) return;
    if (dirty) setConfirmDiscard(true);
    else onClose();
  }

  function update<K extends keyof ProductCategoryInput>(key: K, value: ProductCategoryInput[K]) {
    setDetails((current) => ({
      ...current, [key]: value,
      ...(!record && key === "name" && (!current.slug || current.slug === slugify(current.name)) ? { slug: slugify(String(value)) } : {}),
    }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || submitLock.current) return;
    const invalid = event.currentTarget.querySelector<HTMLInputElement | HTMLSelectElement>(":invalid");
    if (invalid) { invalid.reportValidity(); invalid.focus(); return; }
    if (props.mode === "draft" && props.existingSlugs.includes(details.slug.trim())) {
      setError("A product type in this category already uses this slug.");
      return;
    }
    submitLock.current = true;
    setSaving(true);
    setError("");
    try {
      if (props.mode === "draft") {
        props.onSaved(details);
      } else {
        const input = { ...details, productCategoryId: props.category.id };
        const saved = props.record ? await updateProductType(props.record.id, input) : await createProductType(input);
        props.onSaved(saved);
      }
    } catch (error) {
      setError(productErrorMessage(error));
      submitLock.current = false;
      setSaving(false);
    }
  }

  return (
    <>
      <Dialog open onOpenChange={(open) => { if (!open) close(); }}>
        <DialogContent showCloseButton={!busy} className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{record ? "Edit product type" : "Add product type"}</DialogTitle>
            <DialogDescription>Category: <span className="font-medium text-foreground">{category.name}</span></DialogDescription>
            {props.mode === "draft" && <p className="text-xs text-muted-foreground">This type will be saved when you create the category.</p>}
          </DialogHeader>
          <form id="product-type-popup" noValidate onSubmit={submit} className="space-y-4">
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <fieldset disabled={busy} className="min-w-0 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Name"><Input required maxLength={250} pattern=".*\S.*" value={details.name} onChange={(event) => update("name", event.target.value)} /></FormField>
                <FormField label="Slug"><Input required maxLength={250} pattern="[a-z0-9]+(-[a-z0-9]+)*" title="Use lowercase letters, numbers, and single hyphens." value={details.slug} onChange={(event) => update("slug", event.target.value)} /></FormField>
                <FormField label="Status"><select className={selectClass} value={String(details.isActive)} onChange={(event) => update("isActive", event.target.value === "true")}><option value="true">Active</option><option value="false">Inactive</option></select></FormField>
                <FormField label="Display order"><Input type="number" required min="0" max={2147483647} step="1" value={Number.isNaN(details.sortOrder) ? "" : details.sortOrder} onChange={(event) => update("sortOrder", event.target.valueAsNumber)} /></FormField>
              </div>
              <FormField label="Description"><Textarea className="min-h-20" maxLength={50000} value={details.description ?? ""} onChange={(event) => update("description", event.target.value || null)} /></FormField>
              <BannerUpload value={details.bannerImage} onChange={(key) => update("bannerImage", key)} onLoadingChange={setUploading} />
            </fieldset>
          </form>
          <DialogFooter>
            <Button type="button" variant="outline" disabled={busy} onClick={close}>Cancel</Button>
            <Button type="submit" form="product-type-popup" disabled={busy || Boolean(record && !dirty)}>{busy && <LoaderCircle className="size-4 animate-spin" />}{uploading ? "Uploading…" : saving ? "Saving…" : record ? "Save changes" : props.mode === "draft" ? "Add product type" : "Create product type"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <AlertDialog open={confirmDiscard} onOpenChange={setConfirmDiscard}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Discard unsaved changes?</AlertDialogTitle><AlertDialogDescription>Your product type changes have not been saved.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Keep editing</AlertDialogCancel><AlertDialogAction variant="destructive" onClick={onClose}>Discard changes</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Textarea,
} from "@/components/ui";
import { Loader } from "@/components/shared/loader";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { ArrowLeft } from "lucide-react";
import { FormError, FormField } from "@/components/shared/form-fields";
import { CategoryTypeDrafts } from "@/components/categories/product-types/category-type-drafts";
import { BannerUpload } from "@/components/uploads/file-upload";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { productErrorMessage } from "@/lib/products/api";
import { createProductCategory, createProductType, updateProductCategory } from "@/lib/products/classifications";
import { slugify } from "@/lib/products/slugify";
import type { ProductCategoryInput, ProductCategoryRecord } from "@/types/product-classifications";

const emptyDetails: ProductCategoryInput = { name: "", slug: "", description: null, bannerImage: null, sortOrder: 0, isActive: true };
const selectClass = "h-8 w-full min-w-0 rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

export function CategoryForm({ initial }: { initial?: ProductCategoryRecord }) {
  const router = useRouter();
  const [baseline] = useState<ProductCategoryInput>(() => initial ? {
    name: initial.name, slug: initial.slug, description: initial.description,
    bannerImage: initial.bannerImage, sortOrder: initial.sortOrder, isActive: initial.isActive,
  } : emptyDetails);
  const [details, setDetails] = useState(baseline);
  const [draftTypes, setDraftTypes] = useState<ProductCategoryInput[]>([]);
  const [createdCategoryId, setCreatedCategoryId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const submitLock = useRef(false);
  const busy = uploading || submitting;
  const dirty = draftTypes.length > 0 || JSON.stringify(details) !== JSON.stringify(baseline);

  useUnsavedChanges(!completed && dirty, !completed && busy, setPendingHref);

  function update<K extends keyof ProductCategoryInput>(key: K, value: ProductCategoryInput[K]) {
    setDetails((current) => ({ ...current, [key]: value,
      ...(!initial && key === "name" && (!current.slug || current.slug === slugify(current.name)) ? { slug: slugify(String(value)) } : {}),
    }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || submitLock.current) return;
    const invalid = event.currentTarget.querySelector<HTMLInputElement | HTMLSelectElement>(":invalid");
    if (invalid) { invalid.reportValidity(); invalid.focus(); return; }
    submitLock.current = true;
    setSubmitting(true);
    setError("");
    let categoryId = initial?.id ?? createdCategoryId;
    try {
      if (categoryId) await updateProductCategory(categoryId, details);
      else {
        const category = await createProductCategory(details);
        categoryId = category.id;
        setCreatedCategoryId(category.id);
      }
      for (const [index, type] of draftTypes.entries()) {
        await createProductType({ ...type, productCategoryId: categoryId });
        setDraftTypes(draftTypes.slice(index + 1));
      }
      setCompleted(true);
      router.replace(initial ? "/categories" : `/categories/${categoryId}/edit#product-types`);
    } catch (error) {
      const message = productErrorMessage(error);
      setError(!initial && categoryId ? `The category is saved. ${message} Retry to save the remaining changes.` : message);
      submitLock.current = false;
      setSubmitting(false);
    }
  }

  return (
    <div className="min-w-0 space-y-6 font-sans text-sm">
      <Button nativeButton={false} variant="ghost" className="-ml-2 w-fit" render={<Link href="/categories" />}><ArrowLeft />Back to categories</Button>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">{initial ? "Edit" : "Add"} category</h1>
          <p className="text-sm text-muted-foreground">{initial ? "Update category details and display settings." : "Create a category to organize your products and product types."}</p>
        </div>
        <Button type="submit" form="category-form" disabled={busy || completed || Boolean(initial && !dirty)}>{submitting && <Loader className="size-4" />}{submitting ? "Saving…" : initial ? "Save changes" : "Create category"}</Button>
      </div>
      {error && <FormError message={error} />}
      <form id="category-form" noValidate onSubmit={submit} aria-busy={busy}>
        <Card>
          <CardHeader><CardTitle className="font-sans text-base font-semibold">Category details</CardTitle><CardDescription>Set the name, image, visibility, and display order.</CardDescription></CardHeader>
          <CardContent>
            <fieldset disabled={busy || completed} className="min-w-0 space-y-6">
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField label="Name"><Input required pattern=".*\S.*" maxLength={250} value={details.name} onChange={(event) => update("name", event.target.value)} /></FormField>
                <FormField label="Slug"><Input required maxLength={250} pattern="[a-z0-9]+(-[a-z0-9]+)*" title="Use lowercase letters, numbers, and single hyphens between words." value={details.slug} onChange={(event) => update("slug", event.target.value)} /></FormField>
                <FormField label="Status"><select className={selectClass} value={String(details.isActive)} onChange={(event) => update("isActive", event.target.value === "true")}><option value="true">Active</option><option value="false">Inactive</option></select></FormField>
                <div className="space-y-2"><FormField label="Display order"><Input type="number" required min="0" max={2147483647} step="1" value={Number.isNaN(details.sortOrder) ? "" : details.sortOrder} onChange={(event) => update("sortOrder", event.target.valueAsNumber)} /></FormField><p className="text-xs text-muted-foreground">Lower numbers appear first.</p></div>
                <BannerUpload value={details.bannerImage} onChange={(key) => update("bannerImage", key)} onLoadingChange={setUploading} />
              </div>
              <FormField label="Description"><Textarea className="min-h-28" maxLength={50000} value={details.description ?? ""} onChange={(event) => update("description", event.target.value || null)} /></FormField>
            </fieldset>
          </CardContent>
        </Card>
      </form>
      {!initial && <CategoryTypeDrafts categoryName={details.name} types={draftTypes} disabled={busy || completed} onChange={setDraftTypes} />}
      <AlertDialog open={pendingHref !== null} onOpenChange={(open) => { if (!open) setPendingHref(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Discard unsaved changes?</AlertDialogTitle><AlertDialogDescription>You have unsaved category changes. Discard them to leave this page?</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Keep Editing</AlertDialogCancel><AlertDialogAction variant="destructive" onClick={() => { if (pendingHref) router.push(pendingHref); setPendingHref(null); }}>Discard Changes</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

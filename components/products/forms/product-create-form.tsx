"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FormFieldsSkeleton } from "@/components/records/loading";
import { FormError, FormField } from "@/components/shared/form-fields";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { createProduct, fetchProductOptions, productErrorMessage } from "@/lib/products/api";
import type { ProductCreateInput, ProductInput, ProductOptions } from "@/types/products";
import { slugify } from "@/lib/products/slugify";
import { ProductDetailsFields } from "./product-details-fields";

const emptyProduct: ProductCreateInput = {
  zId: "", name: "", slug: "", sku: null, description: null,
  productCategoryId: "", productTypeId: "", stockQuantity: 0, bannerImage: null,
  isActive: true, unitPrice: "", dealerPrice: null, gstRate: null,
  productGroup: null, productCode: null, hsnCode: null,
};

export function ProductCreateForm() {
  const router = useRouter();
  const [details, setDetails] = useState(emptyProduct);
  const [options, setOptions] = useState<ProductOptions | null>(null);
  const [loadError, setLoadError] = useState("");
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const submitLock = useRef(false);
  const busy = uploading || submitting;
  const dirty = JSON.stringify(details) !== JSON.stringify(emptyProduct);
  const ready = options?.types.some((type) => options.categories.some((category) => category.id === type.productCategoryId)) ?? false;

  useUnsavedChanges(!created && dirty, !created && busy, setPendingHref);

  useEffect(() => {
    const controller = new AbortController();
    fetchProductOptions(controller.signal)
      .then((data) => { if (!controller.signal.aborted) { setOptions(data); setLoadError(""); } })
      .catch((error) => { if (!controller.signal.aborted) setLoadError(productErrorMessage(error)); })
      .finally(() => { if (!controller.signal.aborted) setLoadingOptions(false); });
    return () => controller.abort();
  }, [attempt]);

  function update(values: Partial<ProductInput>) {
    setDetails((current) => ({
      ...current,
      ...values,
      ...(values.name !== undefined && (!current.slug || current.slug === slugify(current.name)) ? { slug: slugify(values.name) } : {}),
    }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !ready || submitLock.current) return;
    const invalid = event.currentTarget.querySelector<HTMLInputElement | HTMLSelectElement>(":invalid");
    if (invalid) {
      invalid.reportValidity();
      invalid.focus();
      return;
    }
    submitLock.current = true;
    setSubmitting(true);
    setError("");
    try {
      await createProduct(details);
      setCreated(true);
      router.replace("/products");
    } catch (error) {
      setError(productErrorMessage(error));
      submitLock.current = false;
      setSubmitting(false);
    }
  }

  return (
    <div className="min-w-0 space-y-6 font-sans text-sm">
      <Button nativeButton={false} variant="ghost" className="-ml-2 w-fit" render={<Link href="/products" />}><ArrowLeft />Back to products</Button>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">Add product</h1>
          <p className="text-sm text-muted-foreground">Create the product, then manage its gallery and documentation.</p>
        </div>
        <Button type="submit" form="create-product" disabled={!ready || busy || created || loadingOptions || Boolean(loadError)}>{(submitting || loadingOptions) && <LoaderCircle className="size-4 animate-spin" />}{submitting ? "Creating…" : loadingOptions ? "Loading…" : "Create product"}</Button>
      </div>
      {loadError && <FormError message={loadError} onRetry={() => { setLoadingOptions(true); setAttempt((value) => value + 1); }} retrying={loadingOptions} />}
      <form id="create-product" noValidate onSubmit={submit} className="space-y-4">
        {options && !ready && !loadError && <p role="status" className="rounded-lg border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">Set up a category and its product types before creating a product. <Link href="/categories" className="font-medium text-primary underline underline-offset-4">Manage categories</Link></p>}
        {error && <FormError message={error} />}
        <Card>
          <CardHeader>
            <CardTitle className="font-sans text-base font-semibold">Product Details</CardTitle>
            <CardDescription>Enter product information, inventory, pricing, and tax details.</CardDescription>
          </CardHeader>
          <CardContent>
            <fieldset disabled={busy || !ready || created || loadingOptions || Boolean(loadError)} className="min-w-0 space-y-6">
              <div className="max-w-md space-y-2">
                <FormField label="Zoho ID"><Input disabled readOnly value={details.zId} /></FormField>
                <p className="text-xs text-muted-foreground">Managed by Zoho.</p>
              </div>
              {loadingOptions && !options ? <FormFieldsSkeleton count={14} /> : <ProductDetailsFields details={details} options={options ?? { categories: [], types: [] }} onChange={update} onLoadingChange={setUploading} />}
            </fieldset>
          </CardContent>
        </Card>
      </form>
      <AlertDialog open={pendingHref !== null} onOpenChange={(open) => { if (!open) setPendingHref(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard unsaved changes?</AlertDialogTitle>
            <AlertDialogDescription>Your product has not been created. Discard your changes to leave this page?</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep Editing</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => { if (pendingHref) router.push(pendingHref); setPendingHref(null); }}>Discard Changes</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

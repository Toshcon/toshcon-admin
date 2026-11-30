"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, useEffect } from "react";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormError, FormField } from "@/components/shared/form-fields";
import { Input } from "@/components/ui/input";
import { productErrorMessage, saveProductSection, fetchProduct, fetchProductOptions } from "@/lib/products/api";
import { ProductFiles } from "@/components/products/media/product-files";
import { ProductDetailsFields } from "./forms/product-details-fields";
import type { ProductDraft, ProductFile, ProductOptions } from "@/types/products";
import { EditorSkeleton } from "@/components/records/loading";

const tabs = ["Product Details", "Product Gallery", "Product Documentation"] as const;

export function ProductEditor({ initial, options, loadError = "", onRetry, loading = false }: {
  initial: ProductDraft;
  options: ProductOptions;
  loadError?: string;
  onRetry?: () => void;
  loading?: boolean;
}) {
  const [details, setDetails] = useState(initial.product);
  const [images, setImages] = useState(initial.images);
  const [documents, setDocuments] = useState(initial.documents);
  const [tab, setTab] = useState(0);
  const router = useRouter();
  const [pending, setPending] = useState<{ tab: number } | { href: string } | null>(null);
  const [busyTab, setBusyTab] = useState<number | null>(null);
  const [messages, setMessages] = useState(["", "", ""]);
  const [saved, setSaved] = useState(() => ({ ...initial, product: details }));
  const [saveError, setSaveError] = useState("");
  const sameFiles = (current: ProductFile[], previous: ProductFile[]) => current.length === previous.length && current.every((file, index) => file.id === previous[index].id && file.key === previous[index].key && file.displayName === previous[index].displayName);
  const dirty = [JSON.stringify(details) !== JSON.stringify(saved.product), !sameFiles(images, saved.images), !sameFiles(documents, saved.documents)];
  const hasUnsavedChanges = dirty.some(Boolean);

  useUnsavedChanges(hasUnsavedChanges, busyTab !== null, (href) => setPending({ href }));

  function selectTab(next: number) {
    if (next === tab || busyTab !== null) return;
    setSaveError("");
    if (dirty[tab]) setPending({ tab: next });
    else {
      setTab(next);
      document.getElementById(`product-tab-${next}`)?.focus();
    }
  }

  function discardAndContinue() {
    if (!pending) return;
    setSaveError("");
    if ("href" in pending) {
      setDetails(saved.product);
      setImages(saved.images);
      setDocuments(saved.documents);
      router.push(pending.href);
    } else {
      if (tab === 0) setDetails(saved.product);
      if (tab === 1) setImages(saved.images);
      if (tab === 2) setDocuments(saved.documents);
      setMessages((current) => current.map((message, index) => index === tab ? "" : message));
      setTab(pending.tab);
      document.getElementById(`product-tab-${pending.tab}`)?.focus();
    }
    setPending(null);
  }

  async function save(event: FormEvent<HTMLFormElement>, index: number) {
    event.preventDefault();
    const invalid = event.currentTarget.querySelector<HTMLInputElement>(":invalid");
    if (invalid) {
      requestAnimationFrame(() => { invalid.reportValidity(); invalid.focus(); });
      return;
    }
    if (busyTab !== null) return;
    const draft = { product: index === 0 ? details : saved.product, images: index === 1 ? images : saved.images, documents: index === 2 ? documents : saved.documents };
    setBusyTab(index);
    setSaveError("");
    try {
      const result = await saveProductSection(saved.product.id, index, draft);
      setSaved((current) => ({ product: index === 0 ? result.product : { ...current.product, updatedAt: result.product.updatedAt }, images: index === 1 ? result.images : current.images, documents: index === 2 ? result.documents : current.documents }));
      if (index === 0) setDetails(result.product);
      else setDetails((current) => ({ ...current, updatedAt: result.product.updatedAt }));
      if (index === 1) setImages(result.images);
      if (index === 2) setDocuments(result.documents);
      setMessages((current) => current.map((message, tabIndex) => tabIndex === index ? "Saved successfully." : message));
    } catch (error) {
      setSaveError(productErrorMessage(error));
    } finally {
      setBusyTab(null);
    }
  }

  return (
    <div className="min-w-0 space-y-6 font-sans text-sm">
      <Button nativeButton={false} variant="ghost" className="-ml-2 w-fit" render={<Link href="/products" />}><ArrowLeft />Back to products</Button>
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">Edit product</h1>
        </div>
        <p className="text-sm text-muted-foreground">Manage product details, images, and documentation.</p>
      </div>
      {loadError && <FormError message={loadError} onRetry={onRetry} retrying={loading} />}
      <div className="space-y-5">
        <div className="flex min-w-0 items-center justify-between gap-3 border-b pb-2">
          <div role="tablist" aria-label="Product sections" className="-mb-2 flex min-w-0 gap-4 overflow-x-auto sm:gap-6">
            {tabs.map((label, index) => (
              <button
                key={label}
                type="button"
                role="tab"
                id={`product-tab-${index}`}
                aria-controls={`product-panel-${index}`}
                aria-selected={tab === index}
                tabIndex={tab === index ? 0 : -1}
                className={`shrink-0 border-b-2 px-1 py-3 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring disabled:opacity-50 ${tab === index ? "border-primary font-medium text-primary" : "border-transparent font-normal text-muted-foreground hover:border-border hover:text-foreground"}`}
                disabled={busyTab !== null}
                onClick={() => selectTab(index)}
                onKeyDown={(event) => {
                  const next = event.key === "ArrowRight" ? (index + 1) % tabs.length : event.key === "ArrowLeft" ? (index + tabs.length - 1) % tabs.length : event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : null;
                  if (next === null) return;
                  event.preventDefault();
                  selectTab(next);
                }}
              >{label}</button>
            ))}
          </div>
          <Button type="submit" form={`product-form-${tab}`} aria-label={`Save ${tabs[tab]}`} disabled={!dirty[tab] || busyTab !== null}>{busyTab !== null && <LoaderCircle className="size-4 animate-spin" />}Save</Button>
        </div>
        <p role="status" className={dirty[tab] || busyTab === tab || messages[tab] ? "text-xs text-muted-foreground" : "sr-only"}>{busyTab === tab ? "Please wait…" : dirty[tab] ? "Unsaved changes" : messages[tab] || "No unsaved changes"}</p>
        {saveError && <FormError message={saveError} />}
        {tabs.map((label, index) => (
          <div key={label} role="tabpanel" id={`product-panel-${index}`} data-tab={index} aria-labelledby={`product-tab-${index}`} hidden={tab !== index} tabIndex={0} className="outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <form id={`product-form-${index}`} noValidate onSubmit={(event) => save(event, index)}>
              <Card>
                <CardHeader>
                  <CardTitle className="font-sans text-base font-semibold">{label}</CardTitle>
                  <CardDescription>{index === 0 ? "Manage product information, inventory, pricing, and tax details." : index === 1 ? "Manage product images and their display order." : "Manage product documents, display names, and their display order."}</CardDescription>
                </CardHeader>
                <CardContent>
                  <fieldset disabled={busyTab !== null} className="min-w-0">
                  {index === 0 ? (
                    <div className="space-y-6">
                      <div className="max-w-md">
                        <FormField label="Zoho ID"><Input disabled readOnly value={details.zId} /></FormField>
                      </div>
                      <ProductDetailsFields details={details} options={options} onChange={(values) => setDetails((current) => ({ ...current, ...values }))} onLoadingChange={(loading) => setBusyTab(loading ? 0 : null)} />
                    </div>
                  ) : index === 1 ? <ProductFiles kind="images" files={images} onChange={setImages} onLoadingChange={(loading) => setBusyTab(loading ? 1 : null)} /> : <ProductFiles kind="documents" files={documents} onChange={setDocuments} onLoadingChange={(loading) => setBusyTab(loading ? 2 : null)} />}
                  </fieldset>
                </CardContent>
              </Card>
            </form>
          </div>
        ))}
      </div>
      <AlertDialog open={pending !== null} onOpenChange={(open) => { if (!open) setPending(null); }}>
        <AlertDialogContent finalFocus={() => document.getElementById(`product-tab-${tab}`)}>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard unsaved changes?</AlertDialogTitle>
            <AlertDialogDescription>{pending && "href" in pending ? "You have unsaved product changes. Discard them to leave this page?" : `You have unsaved changes in ${tabs[tab]}. Discard them to switch tabs?`}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep Editing</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={discardAndContinue}>Discard Changes</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export function ProductLoader({ id }: { id: string }) {
  const [draft, setDraft] = useState<ProductDraft | null>(null);
  const [options, setOptions] = useState<ProductOptions | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    Promise.allSettled([fetchProduct(id, controller.signal), fetchProductOptions(controller.signal)]).then(([product, options]) => {
      if (controller.signal.aborted) return;
      if (product.status === "fulfilled") setDraft(product.value);
      if (options.status === "fulfilled") setOptions(options.value);
      setError(product.status === "rejected" ? productErrorMessage(product.reason) : options.status === "rejected" ? "Product details are available, but category choices couldn’t be loaded. Please try again." : "");
      setLoading(false);
    });
    return () => controller.abort();
  }, [id, attempt]);

  const retry = () => { setLoading(true); setAttempt((value) => value + 1); };
  if (!draft) return <EditorSkeleton kind="product" error={error} onRetry={retry} retrying={loading && Boolean(error)} />;
  const fallbackOptions: ProductOptions = {
    categories: [{ id: draft.product.productCategoryId, name: draft.product.categoryName }],
    types: [{ id: draft.product.productTypeId, name: draft.product.productTypeName, productCategoryId: draft.product.productCategoryId }],
  };
  return <ProductEditor initial={draft} options={options ?? fallbackOptions} loadError={error} onRetry={retry} loading={loading} />;
}

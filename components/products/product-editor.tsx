"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { cloneElement, useEffect, useId, useState, type FormEvent, type ReactElement } from "react";
import { ArrowLeft } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { customerTypeLabels, formatRecordDate } from "@/lib/records/format";
import { mockProducts } from "@/lib/records/mock-data";
import type { ProductRecord } from "@/types/records";
import { ProductFiles } from "./product-files";
import { getProductDraft, saveProductDraft, type ProductFile } from "./product-session";

const tabs = ["Product Details", "Product Gallery", "Product Documentation"] as const;
const selectClass = "h-8 w-full min-w-0 rounded-lg border border-input bg-background px-2.5 text-sm font-normal outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

function Field({ label, children }: { label: string; children: ReactElement<{ id?: string }> }) {
  const id = useId();

  return (
    <div className="min-w-0 space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {cloneElement(children, { id })}
    </div>
  );
}

export function ProductEditor({ product }: { product: ProductRecord }) {
  const [initial] = useState(() => getProductDraft(product));
  const [details, setDetails] = useState(initial.product);
  const [images, setImages] = useState(initial.images);
  const [documents, setDocuments] = useState(initial.documents);
  const [tab, setTab] = useState(0);
  const router = useRouter();
  const [pending, setPending] = useState<{ tab: number } | { href: string } | null>(null);
  const [busyTab, setBusyTab] = useState<number | null>(null);
  const [messages, setMessages] = useState(["", "", ""]);
  const [saved, setSaved] = useState(initial);
  const sameFiles = (current: ProductFile[], previous: ProductFile[]) => current.length === previous.length && current.every((file, index) => file.id === previous[index].id && file.url === previous[index].url && file.displayName === previous[index].displayName);
  const dirty = [JSON.stringify(details) !== JSON.stringify(saved.product), !sameFiles(images, saved.images), !sameFiles(documents, saved.documents)];
  const hasUnsavedChanges = dirty.some(Boolean);

  useEffect(() => {
    if (!hasUnsavedChanges && busyTab === null) return;
    function beforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
    }
    function navigate(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
      if (!link || link.hasAttribute("download") || link.target === "_blank" || link.origin !== window.location.origin || link.href === window.location.href) return;
      event.preventDefault();
      event.stopPropagation();
      if (busyTab === null) setPending({ href: link.pathname + link.search + link.hash });
    }
    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("click", navigate, true);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("click", navigate, true);
    };
  }, [hasUnsavedChanges, busyTab]);

  function selectTab(next: number) {
    if (next === tab || busyTab !== null) return;
    if (dirty[tab]) setPending({ tab: next });
    else {
      setTab(next);
      document.getElementById(`product-tab-${next}`)?.focus();
    }
  }

  function discardAndContinue() {
    if (!pending) return;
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
  const categories = [...new Map(mockProducts.map((item) => [item.productCategoryId, { id: item.productCategoryId, name: item.categoryName }])).values()];
  const types = [...new Map(mockProducts.filter((item) => item.productCategoryId === details.productCategoryId).map((item) => [item.productTypeId, { id: item.productTypeId, name: item.productTypeName }])).values()];

  function update<K extends keyof ProductRecord>(key: K, value: ProductRecord[K]) {
    setDetails((current) => ({ ...current, [key]: value }));
  }

  function save(event: FormEvent<HTMLFormElement>, index: number) {
    event.preventDefault();
    const invalid = event.currentTarget.querySelector<HTMLInputElement>(":invalid");
    if (invalid) {
      requestAnimationFrame(() => { invalid.reportValidity(); invalid.focus(); });
      return;
    }
    if (busyTab !== null) return;
    const draft = { product: index === 0 ? details : saved.product, images: index === 1 ? images : saved.images, documents: index === 2 ? documents : saved.documents };
    saveProductDraft(draft);
    setSaved(draft);
    setMessages((current) => current.map((message, tabIndex) => tabIndex === index ? "Saved for this session." : message));
  }

  return (
    <div className="min-w-0 space-y-6 font-sans text-sm">
      <Button nativeButton={false} variant="ghost" className="-ml-2 w-fit" render={<Link href="/products" />}><ArrowLeft />Back to products</Button>
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">Edit product</h1>
          <Badge variant="outline">Sample data</Badge>
        </div>
        <p className="text-sm text-muted-foreground">Edits and files are saved for this app session and reset when you reload the page.</p>
      </div>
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
          <Button type="submit" form={`product-form-${tab}`} aria-label={`Save ${tabs[tab]}`} disabled={!dirty[tab] || busyTab !== null}>Save</Button>
        </div>
        <p role="status" className={dirty[tab] || busyTab === tab || messages[tab] ? "text-xs text-muted-foreground" : "sr-only"}>{busyTab === tab ? "Reading files…" : dirty[tab] ? "Unsaved changes" : messages[tab] || "No unsaved changes"}</p>
        {tabs.map((label, index) => (
          <div key={label} role="tabpanel" id={`product-panel-${index}`} data-tab={index} aria-labelledby={`product-tab-${index}`} hidden={tab !== index} tabIndex={0} className="outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <form id={`product-form-${index}`} noValidate onSubmit={(event) => save(event, index)}>
              <Card>
                <CardHeader>
                  <CardTitle className="font-sans text-base font-semibold">{label}</CardTitle>
                  <CardDescription>{index === 0 ? "Manage product information, inventory, and customer-specific prices." : index === 1 ? "Manage product images and their display order." : "Manage product documents, display names, and their display order."}</CardDescription>
                </CardHeader>
                <CardContent>
                  {index === 0 ? (
                    <div className="space-y-6">
                      <div className="grid gap-5 sm:grid-cols-2">
                        <Field label="Name"><Input required pattern=".*\S.*" value={details.name} onChange={(event) => update("name", event.target.value)} /></Field>
                        <Field label="SKU"><Input value={details.sku ?? ""} onChange={(event) => update("sku", event.target.value || null)} /></Field>
                        <Field label="Slug"><Input required pattern="[a-z0-9]+(-[a-z0-9]+)*" title="Use lowercase letters, numbers, and single hyphens between words." value={details.slug} onChange={(event) => update("slug", event.target.value)} /></Field>
                        <Field label="Status">
                          <select className={selectClass} value={String(details.isActive)} onChange={(event) => update("isActive", event.target.value === "true")}>
                            <option value="true">Active</option><option value="false">Inactive</option>
                          </select>
                        </Field>
                        <Field label="Category">
                          <select className={selectClass} value={details.productCategoryId} onChange={(event) => {
                            const category = categories.find((item) => item.id === event.target.value)!;
                            const type = mockProducts.find((item) => item.productCategoryId === category.id)!;
                            setDetails((current) => ({ ...current, productCategoryId: category.id, categoryName: category.name, productTypeId: type.productTypeId, productTypeName: type.productTypeName }));
                          }}>
                            {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                          </select>
                        </Field>
                        <Field label="Product type">
                          <select className={selectClass} value={details.productTypeId} onChange={(event) => {
                            const type = types.find((item) => item.id === event.target.value)!;
                            setDetails((current) => ({ ...current, productTypeId: type.id, productTypeName: type.name }));
                          }}>
                            {types.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                          </select>
                        </Field>
                        <Field label="Stock quantity"><Input type="number" required min="0" max={Number.MAX_SAFE_INTEGER} step="1" value={Number.isNaN(details.stockQuantity) ? "" : details.stockQuantity} onChange={(event) => update("stockQuantity", event.target.valueAsNumber)} /></Field>
                        <Field label="Banner image"><Input value={details.bannerImage ?? ""} placeholder="Image URL or storage key" onChange={(event) => update("bannerImage", event.target.value || null)} /></Field>
                      </div>
                      <Field label="Description"><Textarea className="min-h-28" value={details.description ?? ""} onChange={(event) => update("description", event.target.value || null)} /></Field>
                      <div className="space-y-4 border-t pt-5">
                        <h2 className="font-sans text-base leading-snug font-semibold">Prices by customer type</h2>
                        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                          {details.prices.map((price) => (
                            <Field key={price.id} label={`${customerTypeLabels[price.userType]} price (INR)`}>
                              <Input type="number" required min="0" step="0.01" value={price.price} onChange={(event) => update("prices", details.prices.map((item) => item.id === price.id ? { ...item, price: event.target.value } : item))} />
                            </Field>
                          ))}
                        </div>
                      </div>
                      <div className="grid gap-5 border-t pt-5 sm:grid-cols-2">
                        <Field label="Product ID"><Input readOnly value={details.id} /></Field>
                        <Field label="Category ID"><Input readOnly value={details.productCategoryId} /></Field>
                        <Field label="Product type ID"><Input readOnly value={details.productTypeId} /></Field>
                        <Field label="Created"><Input readOnly value={formatRecordDate(details.createdAt)} /></Field>
                        <Field label="Updated"><Input readOnly value={formatRecordDate(details.updatedAt)} /></Field>
                      </div>
                    </div>
                  ) : index === 1 ? <ProductFiles kind="images" files={images} onChange={setImages} onLoadingChange={(loading) => setBusyTab(loading ? 1 : null)} /> : <ProductFiles kind="documents" files={documents} onChange={setDocuments} onLoadingChange={(loading) => setBusyTab(loading ? 2 : null)} />}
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

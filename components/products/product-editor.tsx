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
} from "@/components/ui";
import { Loader } from "@/components/shared/loader";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { ArrowLeft } from "lucide-react";
import { FormError, FormField } from "@/components/shared/form-fields";
import {
  fetchProductOptions,
  productErrorMessage,
  saveProductSection,
  saveProductSeo,
} from "@/lib/products/api";
import { useServerData } from "@/hooks/use-server-data";
import { ProductFiles } from "@/components/products/media/product-files";
import { ProductDetailsFields } from "./forms/product-details-fields";
import { ProductSeoFields } from "./forms/product-seo-fields";
import type {
  ProductDraft,
  ProductFile,
  ProductOptions,
  ProductSeo,
} from "@/types/products";

const tabs = [
  "Product Details",
  "Product Gallery",
  "Product Documentation",
  "Product SEO",
] as const;

export function ProductEditor({ initial }: { initial: ProductDraft & { seo: ProductSeo } }) {
  const choices = useServerData(fetchProductOptions);
  const options: ProductOptions =
    choices.state.status === "success"
      ? choices.state.data
      : {
          categories: [
            {
              id: initial.product.productCategoryId,
              name: initial.product.categoryName,
            },
          ],
          types: [
            {
              id: initial.product.productTypeId,
              name: initial.product.productTypeName,
              productCategoryId: initial.product.productCategoryId,
            },
          ],
        };
  const [details, setDetails] = useState(initial.product);
  const [images, setImages] = useState(initial.images);
  const [documents, setDocuments] = useState(initial.documents);
  const [seo, setSeo] = useState(initial.seo);
  const [savedSeo, setSavedSeo] = useState(initial.seo);
  const [tab, setTab] = useState(0);
  const router = useRouter();
  const [pending, setPending] = useState<
    { tab: number } | { href: string } | null
  >(null);
  const [busyTab, setBusyTab] = useState<number | null>(null);
  const [messages, setMessages] = useState(["", "", "", ""]);
  const [saved, setSaved] = useState<ProductDraft>(initial);
  const [saveError, setSaveError] = useState("");
  const sameFiles = (current: ProductFile[], previous: ProductFile[]) =>
    current.length === previous.length &&
    current.every(
      (file, index) =>
        file.id === previous[index].id &&
        file.key === previous[index].key &&
        file.displayName === previous[index].displayName,
    );
  const dirty = [
    JSON.stringify(details) !== JSON.stringify(saved.product),
    !sameFiles(images, saved.images),
    !sameFiles(documents, saved.documents),
    JSON.stringify(seo) !== JSON.stringify(savedSeo),
  ];
  const hasUnsavedChanges = dirty.some(Boolean);

  useUnsavedChanges(hasUnsavedChanges, busyTab !== null, (href) =>
    setPending({ href }),
  );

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
      setSeo(savedSeo);
      router.push(pending.href);
    } else {
      if (tab === 0) setDetails(saved.product);
      if (tab === 1) setImages(saved.images);
      if (tab === 2) setDocuments(saved.documents);
      if (tab === 3) setSeo(savedSeo);
      setMessages((current) =>
        current.map((message, index) => (index === tab ? "" : message)),
      );
      setTab(pending.tab);
      document.getElementById(`product-tab-${pending.tab}`)?.focus();
    }
    setPending(null);
  }

  async function save(event: FormEvent<HTMLFormElement>, index: number) {
    event.preventDefault();
    const invalid =
      event.currentTarget.querySelector<HTMLInputElement>(":invalid");
    if (invalid) {
      requestAnimationFrame(() => {
        invalid.reportValidity();
        invalid.focus();
      });
      return;
    }
    if (busyTab !== null) return;
    const draft = {
      product: index === 0 ? details : saved.product,
      images: index === 1 ? images : saved.images,
      documents: index === 2 ? documents : saved.documents,
    };
    setBusyTab(index);
    setSaveError("");
    try {
      if (index === 3) {
        const { updatedAt } = await saveProductSeo(saved.product.id, seo);
        setSavedSeo(seo);
        setSaved((current) => ({ ...current, product: { ...current.product, updatedAt } }));
        setDetails((current) => ({ ...current, updatedAt }));
        setMessages((current) => current.map((message, tabIndex) =>
          tabIndex === index ? "Saved successfully." : message,
        ));
        return;
      }
      const result = await saveProductSection(saved.product.id, index, draft);
      setSaved((current) => ({
        product:
          index === 0
            ? result.product
            : { ...current.product, updatedAt: result.product.updatedAt },
        images: index === 1 ? result.images : current.images,
        documents: index === 2 ? result.documents : current.documents,
      }));
      if (index === 0) setDetails(result.product);
      else
        setDetails((current) => ({
          ...current,
          updatedAt: result.product.updatedAt,
        }));
      if (index === 1) setImages(result.images);
      if (index === 2) setDocuments(result.documents);
      setMessages((current) =>
        current.map((message, tabIndex) =>
          tabIndex === index ? "Saved successfully." : message,
        ),
      );
    } catch (error) {
      setSaveError(productErrorMessage(error));
    } finally {
      setBusyTab(null);
    }
  }

  return (
    <div className="min-w-0 space-y-6 font-sans text-sm">
      <Button
        nativeButton={false}
        variant="ghost"
        className="-ml-2 w-fit"
        render={<Link href="/products" />}
      >
        <ArrowLeft />
        Back to products
      </Button>
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">
            Edit product
          </h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Manage product details, images, and documentation.
        </p>
      </div>
      {choices.state.status === "loading" && (
        <p role="status" className="text-sm text-muted-foreground">
          Loading category choices…
        </p>
      )}
      {choices.state.status === "error" && (
        <FormError
          message="Product details are available, but category choices couldn’t be loaded. Please try again."
          onRetry={choices.refresh}
        />
      )}
      <div className="space-y-5">
        <div className="flex min-w-0 items-center justify-between gap-3 border-b pb-2">
          <div
            role="tablist"
            aria-label="Product sections"
            className="-mb-2 flex min-w-0 gap-4 overflow-x-auto sm:gap-6"
          >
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
                  const next =
                    event.key === "ArrowRight"
                      ? (index + 1) % tabs.length
                      : event.key === "ArrowLeft"
                        ? (index + tabs.length - 1) % tabs.length
                        : event.key === "Home"
                          ? 0
                          : event.key === "End"
                            ? tabs.length - 1
                            : null;
                  if (next === null) return;
                  event.preventDefault();
                  selectTab(next);
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <Button
            type="submit"
            form={`product-form-${tab}`}
            aria-label={`Save ${tabs[tab]}`}
            disabled={!dirty[tab] || busyTab !== null}
          >
            {busyTab !== null && <Loader className="size-4" />}Save
          </Button>
        </div>
        <p
          role="status"
          className={
            dirty[tab] || busyTab === tab || messages[tab]
              ? "text-xs text-muted-foreground"
              : "sr-only"
          }
        >
          {busyTab === tab
            ? "Please wait…"
            : dirty[tab]
              ? "Unsaved changes"
              : messages[tab] || "No unsaved changes"}
        </p>
        {saveError && <FormError message={saveError} />}
        {tabs.map((label, index) => (
          <div
            key={label}
            role="tabpanel"
            id={`product-panel-${index}`}
            data-tab={index}
            aria-labelledby={`product-tab-${index}`}
            hidden={tab !== index}
            tabIndex={0}
            className="outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <form
              id={`product-form-${index}`}
              noValidate
              onSubmit={(event) => save(event, index)}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="font-sans text-base font-semibold">
                    {label}
                  </CardTitle>
                  <CardDescription>
                    {index === 0
                      ? "Manage product information, inventory, pricing, and tax details."
                      : index === 1
                        ? "Manage product images and their display order."
                        : index === 2
                          ? "Manage product documents, display names, and their display order."
                          : "Manage product SEO content and metadata."}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <fieldset disabled={busyTab !== null} className="min-w-0">
                    {index === 0 ? (
                      <div className="space-y-6">
                        <div className="max-w-md">
                          <FormField label="Zoho ID">
                            <Input
                              required
                              pattern=".*\S.*"
                              maxLength={250}
                              value={details.zId}
                              onChange={(event) =>
                                setDetails((current) => ({
                                  ...current,
                                  zId: event.target.value,
                                }))
                              }
                            />
                          </FormField>
                        </div>
                        <ProductDetailsFields
                          details={details}
                          options={options}
                          disabled={busyTab !== null}
                          onChange={(values) =>
                            setDetails((current) => ({ ...current, ...values }))
                          }
                          onLoadingChange={(loading) =>
                            setBusyTab(loading ? 0 : null)
                          }
                        />
                      </div>
                    ) : index === 1 ? (
                      <ProductFiles
                        kind="images"
                        files={images}
                        onChange={setImages}
                        onLoadingChange={(loading) =>
                          setBusyTab(loading ? 1 : null)
                        }
                      />
                    ) : index === 2 ? (
                      <ProductFiles
                        kind="documents"
                        files={documents}
                        onChange={setDocuments}
                        onLoadingChange={(loading) =>
                          setBusyTab(loading ? 2 : null)
                        }
                      />
                    ) : (
                      <ProductSeoFields value={seo} onChange={setSeo} />
                    )}
                  </fieldset>
                </CardContent>
              </Card>
            </form>
          </div>
        ))}
      </div>
      <AlertDialog
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open) setPending(null);
        }}
      >
        <AlertDialogContent
          finalFocus={() => document.getElementById(`product-tab-${tab}`)}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>Discard unsaved changes?</AlertDialogTitle>
            <AlertDialogDescription>
              {pending && "href" in pending
                ? "You have unsaved product changes. Discard them to leave this page?"
                : `You have unsaved changes in ${tabs[tab]}. Discard them to switch tabs?`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep Editing</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={discardAndContinue}
            >
              Discard Changes
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
} from "@/components/ui";
import { ProductDescriptionEditor } from "@/components/products/forms/product-description-editor";
import { ProductSeoFields } from "@/components/products/forms/product-seo-fields";
import { BannerUpload } from "@/components/uploads/file-upload";
import { FormField } from "@/components/shared/form-fields";
import { Loader } from "@/components/shared/loader";
import { requestErrorMessage } from "@/lib/axios/error-message";
import { saveEvent, saveEventSeo } from "@/lib/events/api";
import { slugify } from "@/lib/products/slugify";
import type { EventDraft, EventShowcase } from "@/types/events";
import type { ProductSeo } from "@/types/products";

const tabs = ["Event Details", "Event SEO"] as const;

function initialDraft(event?: EventShowcase): EventDraft {
  return {
    title: event?.title ?? "",
    slug: event?.slug ?? "",
    eventDate: event?.eventDate?.slice(0, 10) ?? "",
    bannerImage: event?.bannerImage ?? null,
    content: event?.content ?? "",
  };
}

function initialSeo(event?: EventShowcase): ProductSeo {
  return {
    title: event?.metaTitle ?? "",
    description: event?.metaDescription ?? "",
    keywords: event?.keywords ?? "",
    metaTags: event?.metaTags ?? "",
    metaSchema: event?.metaSchema == null ? "" : JSON.stringify(event.metaSchema, null, 2),
  };
}

function hasVisibleContent(value: string) {
  const plainText = value
    .replace(/<[^>]*>/g, "")
    .replace(/&(?:nbsp|#160|#xA0);/gi, " ")
    .trim();
  return plainText.length > 0 || /<img\b/i.test(value);
}

export function EventDialog({
  event,
  onSaved,
  onClose,
}: {
  event?: EventShowcase;
  onSaved: () => void;
  onClose: () => void;
}) {
  const [baseline] = useState(() => initialDraft(event));
  const [seoBaseline] = useState(() => initialSeo(event));
  const [draft, setDraft] = useState(baseline);
  const [seo, setSeo] = useState(seoBaseline);
  const [tab, setTab] = useState(0);
  const [pendingTab, setPendingTab] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);
  const busy = saving || uploading;
  const dirtyDetails = JSON.stringify(draft) !== JSON.stringify(baseline);
  const dirtySeo = JSON.stringify(seo) !== JSON.stringify(seoBaseline);
  const dirty = tab === 0 ? dirtyDetails : dirtySeo;
  const anyDirty = dirtyDetails || dirtySeo;

  useEffect(() => {
    if (!anyDirty && !busy) return;
    const beforeUnload = (beforeEvent: BeforeUnloadEvent) => beforeEvent.preventDefault();
    window.addEventListener("beforeunload", beforeUnload);
    return () => window.removeEventListener("beforeunload", beforeUnload);
  }, [anyDirty, busy]);

  function close() {
    if (busy) return;
    if (anyDirty) setConfirmDiscard(true);
    else onClose();
  }

  function selectTab(next: number) {
    if (next === tab || busy) return;
    setError("");
    if (event && dirty) setPendingTab(next);
    else setTab(next);
  }

  function discardPendingTab() {
    if (pendingTab === null) return;
    if (tab === 0) setDraft(baseline);
    else setSeo(seoBaseline);
    setError("");
    setTab(pendingTab);
    setPendingTab(null);
  }

  const set = <K extends keyof EventDraft>(key: K, value: EventDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  async function submit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    if (busy || submitting.current) return;
    if (tab === 0 || !event) {
      if (!draft.title.trim() || !draft.slug.trim() || !draft.eventDate) {
        setTab(0);
        setError("Please fill in the required event details (Title, Slug, and Date).");
        return;
      }
      const invalid = formEvent.currentTarget.querySelector<HTMLInputElement>(":invalid");
      if (invalid) {
        invalid.reportValidity();
        invalid.focus();
        return;
      }
      if (!hasVisibleContent(draft.content)) {
        setTab(0);
        setError("Event content is required.");
        return;
      }
      if (draft.content.length > 50000) {
        setTab(0);
        setError("Event content must be 50,000 characters or fewer.");
        return;
      }
    }
    submitting.current = true;
    setSaving(true);
    setError("");
    try {
      if (tab === 1 && event) {
        await saveEventSeo(event.id, seo);
      } else {
        await saveEvent(draft, event?.id, event ? undefined : seo);
      }
      onSaved();
    } catch (saveError) {
      setError(requestErrorMessage(saveError, "Could not save this event. Please try again."));
    } finally {
      submitting.current = false;
      setSaving(false);
    }
  }

  return (
    <>
      <Dialog open onOpenChange={(open) => { if (!open) close(); }}>
        <DialogContent showCloseButton={!busy} className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{event ? "Edit Event" : "New Event"}</DialogTitle>
            <DialogDescription>
              Manage event details, banner image, content, and SEO metadata.
            </DialogDescription>
          </DialogHeader>
          <div role="tablist" aria-label="Event sections" className="flex gap-4 border-b">
            {tabs.map((label, index) => (
              <button
                key={label}
                type="button"
                role="tab"
                aria-selected={tab === index}
                disabled={busy}
                onClick={() => selectTab(index)}
                className={`border-b-2 px-1 py-2 text-sm outline-none transition-colors disabled:opacity-50 ${
                  tab === index
                    ? "border-primary font-medium text-primary"
                    : "border-transparent font-normal text-muted-foreground hover:border-border hover:text-foreground"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <form noValidate onSubmit={submit} aria-busy={busy} className="space-y-4">
            {tab === 0 ? (
              <fieldset disabled={busy} className="grid min-w-0 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <FormField label="Title *">
                    <Input
                      required
                      pattern=".*\S.*"
                      maxLength={250}
                      value={draft.title}
                      onChange={(changeEvent) => {
                        const title = changeEvent.target.value;
                        setDraft((current) => ({
                          ...current,
                          title,
                          slug: !event && (!current.slug || current.slug === slugify(current.title))
                            ? slugify(title)
                            : current.slug,
                        }));
                      }}
                    />
                  </FormField>
                </div>
                <FormField label="Slug *">
                  <Input
                    required
                    maxLength={250}
                    pattern="[a-z0-9]+(-[a-z0-9]+)*"
                    title="Use lowercase letters, numbers, and single hyphens between words."
                    value={draft.slug}
                    onChange={(changeEvent) => set("slug", changeEvent.target.value)}
                  />
                </FormField>
                <FormField label="Date *">
                  <Input
                    type="date"
                    required
                    value={draft.eventDate}
                    onChange={(changeEvent) => set("eventDate", changeEvent.target.value)}
                  />
                </FormField>
                <div className="sm:col-span-2">
                  <BannerUpload
                    value={draft.bannerImage}
                    onChange={(key) => set("bannerImage", key)}
                    onLoadingChange={setUploading}
                  />
                </div>
                <div className="sm:col-span-2">
                  <FormField label="Content *">
                    <ProductDescriptionEditor
                      value={draft.content}
                      onChange={(value) => set("content", value ?? "")}
                      onLoadingChange={setUploading}
                      disabled={saving}
                    />
                  </FormField>
                </div>
              </fieldset>
            ) : (
              <fieldset disabled={busy}>
                <ProductSeoFields value={seo} onChange={setSeo} />
              </fieldset>
            )}
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <DialogFooter>
              <Button type="button" variant="outline" disabled={busy} onClick={close}>Cancel</Button>
              <Button type="submit" disabled={busy || Boolean(event && !dirty)}>
                {saving && <Loader className="size-4" />}
                {saving ? "Saving…" : event ? "Save changes" : "Create event"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <AlertDialog open={confirmDiscard || pendingTab !== null} onOpenChange={(open) => {
        if (!open) {
          setConfirmDiscard(false);
          setPendingTab(null);
        }
      }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard unsaved changes?</AlertDialogTitle>
            <AlertDialogDescription>Your event changes have not been saved.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep editing</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => {
              if (pendingTab !== null) discardPendingTab();
              else onClose();
            }}>Discard changes</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

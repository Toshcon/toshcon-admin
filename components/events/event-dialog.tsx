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
import { BannerUpload } from "@/components/uploads/file-upload";
import { FormField } from "@/components/shared/form-fields";
import { Loader } from "@/components/shared/loader";
import { requestErrorMessage } from "@/lib/axios/error-message";
import { saveEvent } from "@/lib/events/api";
import { slugify } from "@/lib/products/slugify";
import type { EventDraft, EventShowcase } from "@/types/events";

function initialDraft(event?: EventShowcase): EventDraft {
  return {
    title: event?.title ?? "",
    slug: event?.slug ?? "",
    eventDate: event?.eventDate?.slice(0, 10) ?? "",
    bannerImage: event?.bannerImage ?? null,
    content: event?.content ?? "",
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
  const [draft, setDraft] = useState(baseline);
  const dirty = JSON.stringify(draft) !== JSON.stringify(baseline);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);
  const busy = saving || uploading;

  useEffect(() => {
    if (!dirty && !busy) return;
    const beforeUnload = (beforeEvent: BeforeUnloadEvent) => beforeEvent.preventDefault();
    window.addEventListener("beforeunload", beforeUnload);
    return () => window.removeEventListener("beforeunload", beforeUnload);
  }, [dirty, busy]);

  function close() {
    if (busy) return;
    if (dirty) setConfirmDiscard(true);
    else onClose();
  }

  const set = <K extends keyof EventDraft>(key: K, value: EventDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  async function submit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    if (busy || submitting.current) return;
    const invalid = formEvent.currentTarget.querySelector<HTMLInputElement>(":invalid");
    if (invalid) {
      invalid.reportValidity();
      invalid.focus();
      return;
    }
    if (!hasVisibleContent(draft.content)) {
      setError("Event content is required.");
      return;
    }
    if (draft.content.length > 50000) {
      setError("Event content must be 50,000 characters or fewer.");
      return;
    }
    submitting.current = true;
    setSaving(true);
    setError("");
    try {
      await saveEvent(draft, event?.id);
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
            <DialogDescription>Enter the event details, banner image, and showcase content.</DialogDescription>
          </DialogHeader>
          <form noValidate onSubmit={submit} aria-busy={busy} className="space-y-4">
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
      <AlertDialog open={confirmDiscard} onOpenChange={setConfirmDiscard}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard unsaved changes?</AlertDialogTitle>
            <AlertDialogDescription>Your event changes have not been saved.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep editing</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={onClose}>Discard changes</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

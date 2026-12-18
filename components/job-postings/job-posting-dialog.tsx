"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
  Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader,
  DialogTitle, Input, Textarea,
} from "@/components/ui";
import { ProductDescriptionEditor } from "@/components/products/forms/product-description-editor";
import { FormField } from "@/components/shared/form-fields";
import { Loader } from "@/components/shared/loader";
import { slugify } from "@/lib/products/slugify";
import { saveJob } from "@/lib/careers/api";
import { requestErrorMessage } from "@/lib/axios/error-message";
import type { JobDraft, JobPost } from "@/types/careers";

export const employmentLabels = {
  full_time: "Full time",
  part_time: "Part time",
  contract: "Contract",
  internship: "Internship",
};

function initialDraft(job?: JobPost): JobDraft {
  return {
    jobId: job?.jobId ?? "",
    title: job?.title ?? "",
    slug: job?.slug ?? "",
    department: job?.department ?? "",
    location: job?.location ?? "",
    employmentType: job?.employmentType ?? "full_time",
    experience: job?.experience ?? "",
    description: job?.description ?? "",
    requirements: job?.requirements ?? "",
    linkedinUrl: job?.linkedinUrl ?? "",
    closesAt: job?.closesAt?.slice(0, 10) ?? "",
    isActive: job?.isActive ?? true,
  };
}

export function JobPostingDialog({ job, departments, onSaved, onClose }: {
  job?: JobPost;
  departments: string[];
  onSaved: () => void;
  onClose: () => void;
}) {
  const [baseline] = useState(() => initialDraft(job));
  const [draft, setDraft] = useState(baseline);
  const dirty = JSON.stringify(draft) !== JSON.stringify(baseline);
  const [saving, setSaving] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);

  useEffect(() => {
    if (!dirty && !saving) return;
    const beforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", beforeUnload);
    return () => window.removeEventListener("beforeunload", beforeUnload);
  }, [dirty, saving]);

  function close() {
    if (saving) return;
    if (dirty) setConfirmDiscard(true);
    else onClose();
  }

  const set = <K extends keyof JobDraft>(key: K, value: JobDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving || submitting.current) return;
    if (!draft.description.replace(/<[^>]*>/g, "").replace(/&(?:nbsp|#160|#xA0);/gi, " ").trim()) {
      setError("Description is required.");
      return;
    }
    if (draft.description.length > 50000) {
      setError("Description must be 50,000 characters or fewer.");
      return;
    }
    submitting.current = true;
    setSaving(true);
    setError("");
    try {
      await saveJob(draft, job?.id);
      onSaved();
    } catch (error) {
      setError(requestErrorMessage(error, "Could not save this job posting. Please try again."));
    } finally {
      submitting.current = false;
      setSaving(false);
    }
  };

  return (
    <>
      <Dialog open onOpenChange={(open) => { if (!open) close(); }}>
        <DialogContent showCloseButton={!saving} className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{job ? "Edit Job Post" : "New Job Post"}</DialogTitle>
            <DialogDescription>Enter the job details and the Job ID used for referrals.</DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} aria-busy={saving} className="space-y-4">
            <fieldset disabled={saving} className="grid min-w-0 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <FormField label="Job title *">
                  <Input required pattern=".*\S.*" maxLength={250} value={draft.title} onChange={(event) => {
                    const title = event.target.value;
                    setDraft((current) => ({
                      ...current, title,
                      slug: !job && (!current.slug || current.slug === slugify(current.title)) ? slugify(title) : current.slug,
                    }));
                  }} />
                </FormField>
              </div>
              <FormField label="Job ID *">
                <Input required maxLength={250} pattern="[A-Za-z0-9]+((-|_)[A-Za-z0-9]+)*" title="Use letters, numbers, hyphens or underscores" placeholder="TOSH-ENG-001" value={draft.jobId} onChange={(event) => set("jobId", event.target.value)} />
              </FormField>
              <FormField label="Slug *">
                <Input required maxLength={250} pattern="[a-z0-9]+(-[a-z0-9]+)*" title="Use lowercase letters, numbers and hyphens" value={draft.slug} onChange={(event) => set("slug", event.target.value)} />
              </FormField>
              <FormField label="Department">
                <Input list="job-departments" maxLength={250} value={draft.department} onChange={(event) => set("department", event.target.value)} />
              </FormField>
              <datalist id="job-departments">
                {departments.map((department) => <option key={department} value={department} />)}
              </datalist>
              <FormField label="Location *">
                <Input required pattern=".*\S.*" maxLength={250} value={draft.location} onChange={(event) => set("location", event.target.value)} />
              </FormField>
              <FormField label="Employment type">
                <select className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50" value={draft.employmentType} onChange={(event) => set("employmentType", event.target.value as JobDraft["employmentType"])}>
                  {Object.entries(employmentLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </FormField>
              <FormField label="Experience">
                <Input maxLength={250} value={draft.experience} onChange={(event) => set("experience", event.target.value)} />
              </FormField>
              <FormField label="Closing date">
                <Input type="date" value={draft.closesAt} onChange={(event) => set("closesAt", event.target.value)} />
              </FormField>
              <div className="sm:col-span-2">
                <FormField label="Description *">
                  <ProductDescriptionEditor value={draft.description} onChange={(value) => set("description", value ?? "")} disabled={saving} allowImages={false} />
                </FormField>
              </div>
              <div className="sm:col-span-2">
                <FormField label="Requirements">
                  <Textarea maxLength={50000} rows={3} value={draft.requirements} onChange={(event) => set("requirements", event.target.value)} />
                </FormField>
              </div>
              <FormField label="LinkedIn URL">
                <Input type="url" maxLength={2000} placeholder="https://www.linkedin.com/…" value={draft.linkedinUrl} onChange={(event) => set("linkedinUrl", event.target.value)} />
              </FormField>
              <label className="flex items-center gap-2 text-sm sm:col-span-2">
                <input type="checkbox" checked={draft.isActive} onChange={(event) => set("isActive", event.target.checked)} />
                Active posting
              </label>
            </fieldset>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <DialogFooter>
              <Button type="button" variant="outline" disabled={saving} onClick={close}>Cancel</Button>
              <Button type="submit" disabled={saving || Boolean(job && !dirty)}>{saving && <Loader className="size-4" />}{saving ? "Saving…" : job ? "Save changes" : "Create job post"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <AlertDialog open={confirmDiscard} onOpenChange={setConfirmDiscard}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard unsaved changes?</AlertDialogTitle>
            <AlertDialogDescription>Your job posting changes have not been saved.</AlertDialogDescription>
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

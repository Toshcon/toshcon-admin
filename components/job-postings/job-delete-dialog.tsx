"use client";

import { useRef, useState } from "react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui";
import { Loader } from "@/components/shared/loader";
import { deleteJob } from "@/lib/careers/api";
import { requestErrorMessage } from "@/lib/axios/error-message";
import type { JobPost } from "@/types/careers";

export function JobDeleteDialog({ job, onDeleted, onClose }: {
  job: JobPost;
  onDeleted: () => void;
  onClose: () => void;
}) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const submitLock = useRef(false);

  async function remove() {
    if (submitLock.current) return;
    submitLock.current = true;
    setDeleting(true);
    setError("");
    try {
      await deleteJob(job.id);
      onDeleted();
    } catch (error) {
      setError(requestErrorMessage(error, "Could not delete this job posting."));
      submitLock.current = false;
      setDeleting(false);
    }
  }

  return (
    <AlertDialog open onOpenChange={(open) => { if (!open && !deleting) onClose(); }}>
      <AlertDialogContent aria-busy={deleting}>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete job posting?</AlertDialogTitle>
          <AlertDialogDescription>
            Delete {job.title} ({job.jobId})? Its applications and resumes will be kept. The job posting cannot be restored.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" disabled={deleting} onClick={(event) => {
            event.preventDefault();
            void remove();
          }}>
            {deleting && <Loader className="size-4" />}{deleting ? "Deleting…" : "Delete job posting"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

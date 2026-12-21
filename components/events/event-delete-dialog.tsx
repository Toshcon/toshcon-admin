"use client";

import { useRef, useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui";
import { Loader } from "@/components/shared/loader";
import { requestErrorMessage } from "@/lib/axios/error-message";
import { deleteEvent } from "@/lib/events/api";
import type { EventShowcase } from "@/types/events";

export function EventDeleteDialog({
  event,
  onDeleted,
  onClose,
}: {
  event: EventShowcase;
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
      await deleteEvent(event.id);
      onDeleted();
    } catch (error) {
      setError(requestErrorMessage(error, "Could not delete this event."));
      submitLock.current = false;
      setDeleting(false);
    }
  }

  return (
    <AlertDialog open onOpenChange={(open) => { if (!open && !deleting) onClose(); }}>
      <AlertDialogContent aria-busy={deleting}>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete event?</AlertDialogTitle>
          <AlertDialogDescription>
            Delete {event.title}? This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={deleting}
            onClick={(clickEvent) => {
              clickEvent.preventDefault();
              void remove();
            }}
          >
            {deleting && <Loader className="size-4" />}
            {deleting ? "Deleting…" : "Delete event"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

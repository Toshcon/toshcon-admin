"use client";

import { cloneElement, useId, type ReactElement } from "react";
import { Label } from "@/components/ui/label";
import { AlertCircle, LoaderCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function FormField({ label, children }: { label: string; children: ReactElement<{ id?: string }> }) {
  const id = useId();

  return (
    <div className="min-w-0 space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {cloneElement(children, { id })}
    </div>
  );
}

export function FormError({ message, onRetry, retrying = false }: { message: string; onRetry?: () => void; retrying?: boolean }) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-3 rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3">
      <AlertCircle className="size-4 shrink-0 text-destructive" aria-hidden="true" />
      <p className="min-w-0 flex-1 text-sm">{message}</p>
      {onRetry && <Button type="button" variant="outline" size="sm" disabled={retrying} onClick={onRetry}>
        {retrying ? <LoaderCircle className="size-3.5 animate-spin" /> : <RefreshCw className="size-3.5" />}{retrying ? "Retrying…" : "Try again"}
      </Button>}
    </div>
  );
}

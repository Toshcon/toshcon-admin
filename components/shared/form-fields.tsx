"use client";

import { Label, Button } from "@/components/ui";
import { Loader } from "@/components/shared/loader";
import { useRouteRefresh } from "@/hooks/use-route-refresh";
import { cloneElement, useId, type ReactElement } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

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
        {retrying ? <Loader className="size-3.5" /> : <RefreshCw className="size-3.5" />}{retrying ? "Retrying…" : "Try again"}
      </Button>}
    </div>
  );
}

export function PageLoadError({ message }: { message: string }) {
  const { refreshing, refresh } = useRouteRefresh();
  return <FormError message={message} onRetry={refresh} retrying={refreshing} />;
}

"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function DirectoryState({ status, onRetry, resource = "users and organisations" }: { status: "loading" | "error"; onRetry: () => void; resource?: string }) {
  if (status === "loading") {
    return <div role="status" aria-live="polite" className="space-y-3"><p className="text-sm text-muted-foreground">Loading {resource}…</p><Skeleton className="h-48 w-full" /></div>;
  }

  return (
    <Alert variant="destructive">
      <AlertTitle>Unable to load {resource}</AlertTitle>
      <AlertDescription>Check the server connection and try again.</AlertDescription>
      <Button variant="outline" className="mt-3 w-fit" onClick={onRetry}>Retry</Button>
    </Alert>
  );
}

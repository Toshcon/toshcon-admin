"use client";

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui";
import { useRef, type ReactNode } from "react";

export function RecordDetails({ title, description, triggerLabel, children, onOpenChange }: {
  title: string;
  description: string;
  triggerLabel: string;
  children: ReactNode;
  onOpenChange?: (open: boolean) => void;
}) {
  const titleRef = useRef<HTMLHeadingElement>(null);

  return (
    <Dialog onOpenChange={onOpenChange}>
      <DialogTrigger render={<Button variant="outline" size="sm" aria-label={triggerLabel} />}>View</DialogTrigger>
      <DialogContent initialFocus={titleRef} className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle ref={titleRef} tabIndex={-1} className="outline-none">{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children}
        <DialogFooter showCloseButton />
      </DialogContent>
    </Dialog>
  );
}

export function RecordFields({ fields }: {
  fields: { label: string; value: ReactNode; wide?: boolean }[];
}) {
  return (
    <dl className="grid gap-4 sm:grid-cols-2">
      {fields.map((field) => (
        <div key={field.label} className={field.wide ? "min-w-0 space-y-1 sm:col-span-2" : "min-w-0 space-y-1"}>
          <dt className="text-xs text-muted-foreground">{field.label}</dt>
          <dd className="text-sm wrap-anywhere whitespace-pre-wrap">{field.value ?? "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

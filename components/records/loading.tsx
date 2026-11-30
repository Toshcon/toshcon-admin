"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, ChevronDown, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableHead, TableHeader, TableRow, TableCell } from "@/components/ui/table";
import { FormError } from "@/components/shared/form-fields";

const headers = {
  products: ["Product", "Zoho ID", "Category / type", "Stock", "Unit price (INR)", "Status", "Created", "Actions"],
  categories: ["Category", "Product types", "Slug", "Status", "Display order", "Created", "Actions"],
};

export function FormFieldsSkeleton({ count = 14 }: { count?: number }) {
  const labels = count > 5
    ? ["Name", "SKU", "Slug", "Status", "Category", "Product type", "Stock quantity", "Banner image", "Unit price (INR)", "Dealer price (INR)", "GST rate (%)", "Product group", "Product code", "HSN code"]
    : ["Name", "Slug", "Status", "Display order", "Banner image"];
  return <div className="space-y-6" aria-hidden="true">
    <div className="grid gap-5 sm:grid-cols-2">
      {labels.slice(0, count).map((label) => <div key={label} className="space-y-2"><p className="text-sm font-medium">{label}</p><div className="flex h-8 items-center rounded-lg border border-input px-2.5"><Skeleton className="h-3 w-1/3" /></div></div>)}
    </div>
    <div className="space-y-2"><p className="text-sm font-medium">Description</p><div className="space-y-3 rounded-lg border border-input p-3"><Skeleton className="h-3 w-3/4" /><Skeleton className="h-3 w-1/2" /><Skeleton className="h-3 w-2/3" /></div></div>
  </div>;
}

export function TableSkeleton({ columns, loading = true }: { columns: string[]; loading?: boolean }) {
  const filters = columns[0] === "Product" ? ["All categories", "All statuses", "All stock levels"] : columns[0] === "Category" ? ["All statuses"] : [];
  return <Card className={`min-w-0 ${loading ? "" : "[&_[data-slot=skeleton]]:animate-none"}`} aria-busy={loading}>
    <CardHeader><div className="flex flex-wrap gap-2"><Input disabled placeholder="Search…" className="w-full sm:max-w-xs" />{filters.map((filter) => <Button key={filter} disabled variant="outline" className="w-40 justify-between font-normal">{filter}<ChevronDown className="size-3.5" /></Button>)}</div></CardHeader>
    <CardContent className="p-0">
      <Table className="min-w-[850px]">
        <TableHeader><TableRow>{columns.map((column) => <TableHead key={column} className="px-4">{column}</TableHead>)}</TableRow></TableHeader>
        <TableBody className={loading ? "animate-pulse motion-reduce:animate-none" : undefined}>{Array.from({ length: 6 }, (_, row) => <RecordSkeletonRow key={row} columns={columns} index={row} product={columns.includes("Product")} />)}</TableBody>
      </Table>
    </CardContent>
    <CardFooter className="flex flex-wrap items-center justify-between gap-4"><p className="text-sm text-muted-foreground">{loading ? "Loading records…" : "Records are unavailable"}</p><div className="flex flex-wrap items-center gap-3"><span className="text-sm">Rows per page</span><Button disabled variant="outline" className="w-20 justify-between font-normal">10<ChevronDown className="size-3.5" /></Button><Button disabled variant="outline" size="sm" aria-label="Previous page"><ChevronLeft /></Button><span className="text-sm text-muted-foreground">Page —</span><Button disabled variant="outline" size="sm" aria-label="Next page"><ChevronRight /></Button></div></CardFooter>
  </Card>;
}

export function ListSkeleton({ kind, error = "", onRetry }: { kind: "products" | "categories"; error?: string; onRetry?: () => void }) {
  const category = kind === "categories";
  return <div role={error ? undefined : "status"} aria-label={error ? undefined : `Loading ${kind}`} className="min-w-0 space-y-6">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="space-y-2"><h1 className="text-2xl font-semibold tracking-tight">{category ? "Categories" : "Products"}</h1><p className="text-sm text-muted-foreground">{category ? "Manage categories and the product types within each category." : "Browse product inventory, categories, stock, and pricing."}</p></div>
      <Button disabled><Plus />Add {category ? "category" : "product"}</Button>
    </div>
    {error && <FormError message={error} onRetry={onRetry} />}
    <TableSkeleton columns={headers[kind]} loading={!error} />
  </div>;
}

export function EditorSkeleton({ kind, create = false, error = "", onRetry, retrying = false }: {
  kind: "product" | "category";
  create?: boolean;
  error?: string;
  onRetry?: () => void;
  retrying?: boolean;
}) {
  const product = kind === "product";
  const loading = !error || retrying;
  return <div className={`min-w-0 space-y-6 font-sans text-sm ${loading ? "" : "[&_[data-slot=skeleton]]:animate-none"}`} aria-busy={loading}>
    <Button nativeButton={false} variant="ghost" className="-ml-2 w-fit" render={<Link href={product ? "/products" : "/categories"} />}><ArrowLeft />Back to {product ? "products" : "categories"}</Button>
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="space-y-2"><h1 className="text-2xl font-semibold tracking-tight">{create ? "Add" : "Edit"} {kind}</h1><p className="text-muted-foreground">{product ? "Manage product details, images, and documentation." : "Manage category details and its product types."}</p></div>
      {!product && <Button disabled>{create ? "Create category" : "Save changes"}</Button>}
    </div>
    {product && !create && <div className="flex items-center justify-between gap-3 border-b pb-2"><div className="flex gap-4 overflow-x-auto">{["Product Details", "Product Gallery", "Product Documentation"].map((label) => <span key={label} className="shrink-0 py-3 text-muted-foreground">{label}</span>)}</div><Button disabled>Save</Button></div>}
    {error && <FormError message={error} onRetry={onRetry} retrying={retrying} />}
    {loading && <p role="status" className="sr-only">Loading {kind}…</p>}
    <Card><CardHeader><CardTitle className="font-sans text-base font-semibold">{product ? "Product Details" : "Category details"}</CardTitle></CardHeader><CardContent className="space-y-6">{product && <div className="max-w-md space-y-2"><p className="text-sm font-medium">Zoho ID</p><Input disabled placeholder={loading ? "Loading…" : "Unavailable"} /></div>}<FormFieldsSkeleton count={product ? 14 : 5} /></CardContent></Card>
    {!product && <section className="space-y-4 border-t pt-6"><div className="flex justify-between gap-3"><h2 className="text-base font-semibold">Product types</h2><Button disabled><Plus />Add product type</Button></div>{create ? <div className="space-y-3 rounded-lg border p-4"><Skeleton className="h-4 w-40" /><Skeleton className="h-3 w-28" /></div> : <TableSkeleton columns={["Product type", "Slug", "Status", "Display order", "Created", "Actions"]} loading={loading} />}</section>}
  </div>;
}

export function RecordSkeletonRow({ columns, index, product = false }: { columns: string[]; index: number; product?: boolean }) {
  return <TableRow aria-hidden="true" className="[&_[data-slot=skeleton]]:animate-none">
    {columns.map((column, position) => {
      const id = column.toLowerCase().replace(/[^a-z]/g, "");
      let content;
      if (position === 0) {
        content = <div className="space-y-2 py-1"><Skeleton className={`h-3.5 ${index % 2 ? "w-32" : "w-40"}`} />{product && <Skeleton className="h-3 w-20 opacity-60" />}</div>;
      } else if (id === "category" || id === "categorytype") {
        content = <div className="space-y-2"><Skeleton className="h-3.5 w-28" /><Skeleton className="h-3 w-20 opacity-60" /></div>;
      } else if (id === "isactive" || id === "status") {
        content = <Skeleton className="h-5 w-14 rounded-full" />;
      } else if (id === "actions") {
        content = <div className="flex h-7 w-14 items-center justify-center rounded-md border border-border/60"><Skeleton className="h-2.5 w-7" /></div>;
      } else if (id === "typecount" || id === "producttypes" || id === "sortorder" || id === "displayorder" || id === "stockquantity" || id === "stock") {
        content = <Skeleton className="h-3.5 w-6" />;
      } else if (id.includes("price")) {
        content = <Skeleton className="h-3.5 w-16" />;
      } else if (id === "createdat" || id === "created") {
        content = <Skeleton className="h-3.5 w-24" />;
      } else {
        content = <Skeleton className={`h-3.5 ${index % 3 ? "w-24" : "w-32"}`} />;
      }
      return <TableCell key={column} className="px-4 py-3">{content}</TableCell>;
    })}
  </TableRow>;
}

export function PageError({ kind, reset }: { kind: "product" | "category"; reset: () => void }) {
  const pathname = usePathname();
  const view = pathname.endsWith("/new") ? "create" : pathname.endsWith("/edit") ? "edit" : "list";
  const message = "We couldn’t open this page. Please try again. If this continues, return to the list and reopen the page.";
  return view === "list"
    ? <ListSkeleton kind={kind === "product" ? "products" : "categories"} error={message} onRetry={reset} />
    : <EditorSkeleton kind={kind} create={view === "create"} error={message} onRetry={reset} />;
}

"use client";

import {
  Badge,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";
import { createColumnHelper } from "@tanstack/react-table";
import { RecordDetails, RecordFields } from "@/components/records/record-details";
import { RecordsPageHeader, RecordsTable, type RecordSearchField } from "@/components/records/records-table";
import type { RecordTableFeatures } from "@/components/records/table-features";
import { enquiryReference, enquiryStatusLabels, formatRecordDate } from "@/lib/records/format";
import { Button } from "@/components/ui/button";
import { DirectoryState } from "@/components/users/directory-state";
import { useServerData } from "@/hooks/use-server-data";
import { getEnquiries } from "@/services/server/enquiries";
import type { EnquiryRecord } from "@/types/records";

function EnquiryDetails({ enquiry }: { enquiry: EnquiryRecord }) {
  return (
    <RecordDetails title={`Enquiry ${enquiryReference(enquiry.id)}`} description={enquiry.subject} triggerLabel={`View enquiry ${enquiryReference(enquiry.id)}`}>
      <RecordFields fields={[
        { label: "Enquiry ID", value: enquiry.id, wide: true },
        { label: "Customer", value: enquiry.name },
        { label: "Email", value: enquiry.email },
        { label: "Phone", value: enquiry.phone },
        { label: "Company", value: enquiry.companyName },
        { label: "Customer ID", value: enquiry.userId ?? "Guest enquiry" },
        { label: "Status", value: enquiryStatusLabels[enquiry.status] },
        { label: "Subject", value: enquiry.subject, wide: true },
        { label: "Message", value: enquiry.message, wide: true },
        { label: "Created", value: formatRecordDate(enquiry.createdAt) },
        { label: "Updated", value: formatRecordDate(enquiry.updatedAt) },
      ]} />
      <div className="space-y-2">
        <h3 className="font-medium">Enquired products ({enquiry.products.length})</h3>
        {enquiry.products.length ? (
          <Table>
            <TableCaption className="sr-only">All products included in this enquiry</TableCaption>
            <TableHeader><TableRow><TableHead>Product</TableHead><TableHead>SKU</TableHead><TableHead>Category / type</TableHead><TableHead>Quantity</TableHead></TableRow></TableHeader>
            <TableBody>{enquiry.products.map((product) => (
              <TableRow key={product.id}>
                <TableCell className="whitespace-normal font-medium">{product.name}</TableCell>
                <TableCell>{product.sku ?? "—"}</TableCell>
                <TableCell><p>{product.categoryName}</p><p className="text-xs text-muted-foreground">{product.productTypeName}</p></TableCell>
                <TableCell>{product.quantity ?? 1}</TableCell>
              </TableRow>
            ))}</TableBody>
          </Table>
        ) : <p className="text-sm text-muted-foreground">General enquiry. No specific products selected.</p>}
      </div>
    </RecordDetails>
  );
}

const column = createColumnHelper<RecordTableFeatures, EnquiryRecord>();
const columns = column.columns([
  column.accessor("subject", { header: "Enquiry", cell: ({ row }) => <div className="max-w-64 space-y-1"><p className="truncate font-medium" title={row.original.subject}>{row.original.subject}</p><p className="text-xs text-muted-foreground">{enquiryReference(row.original.id)}</p></div> }),
  column.accessor("name", { header: "Customer", cell: ({ row }) => <div className="space-y-1"><p className="font-medium">{row.original.name}{!row.original.userId && <Badge variant="outline" className="ml-2">Guest</Badge>}</p><p className="text-xs text-muted-foreground">{row.original.email}</p></div> }),
  column.accessor("companyName", { header: "Company / phone", cell: ({ row }) => <div className="space-y-1"><p>{row.original.companyName ?? "—"}</p><p className="text-xs text-muted-foreground">{row.original.phone ?? "No phone"}</p></div> }),
  column.accessor((enquiry) => enquiry.products.length, {
    id: "products",
    header: "Products",
    sortFn: "basic",
    cell: ({ row }) => {
      const products = row.original.products;
      return <div className="max-w-56 space-y-1"><p className="font-medium">{products.length ? `${products.length} ${products.length === 1 ? "product" : "products"}` : "General enquiry"}</p>{products.length > 0 && <p className="truncate text-xs text-muted-foreground" title={products.map((product) => product.name).join(", ")}>{products.map((product) => product.name).join(", ")}</p>}</div>;
    },
  }),
  column.accessor("status", { header: "Status", cell: ({ getValue }) => <Badge variant={getValue() === "new" || getValue() === "in_progress" ? "default" : "outline"}>{enquiryStatusLabels[getValue()]}</Badge> }),
  column.accessor("createdAt", { header: "Created", cell: ({ getValue }) => formatRecordDate(getValue()) }),
  column.display({ id: "actions", header: "Details", cell: ({ row }) => <EnquiryDetails enquiry={row.original} /> }),
]);

function textField(id: string, label: string, getValue: (enquiry: EnquiryRecord) => string | null): RecordSearchField<EnquiryRecord> {
  return { id, label, type: "text", matches: (enquiry, value) => (getValue(enquiry) ?? "").toLowerCase().includes(value.toLowerCase()) };
}

function enquirySearchFields(enquiries: EnquiryRecord[]): RecordSearchField<EnquiryRecord>[] {
  const products = [...new Map(enquiries.flatMap((enquiry) => enquiry.products).map((product) => [product.id, { value: product.id, label: product.name }])).values()];
  return [
    textField("id", "Enquiry ID", (enquiry) => `${enquiry.id} ${enquiryReference(enquiry.id)}`),
    textField("subject", "Subject", (enquiry) => enquiry.subject),
    textField("message", "Message", (enquiry) => enquiry.message),
    textField("name", "Customer name", (enquiry) => enquiry.name),
    textField("email", "Email", (enquiry) => enquiry.email),
    textField("phone", "Phone", (enquiry) => enquiry.phone),
    textField("company", "Company", (enquiry) => enquiry.companyName),
    textField("customerId", "Customer ID", (enquiry) => enquiry.userId),
    { id: "status", label: "Enquiry status", type: "select", options: Object.entries(enquiryStatusLabels).map(([value, label]) => ({ value, label })), matches: (enquiry, value) => enquiry.status === value },
    { id: "product", label: "Enquired product", type: "select", options: products, matches: (enquiry, value) => enquiry.products.some((product) => product.id === value) },
    { id: "sku", label: "Product SKU", type: "text", matches: (enquiry, value) => enquiry.products.some((product) => (product.sku ?? "").toLowerCase().includes(value.toLowerCase())) },
    { id: "source", label: "Customer source", type: "select", options: [{ value: "registered", label: "Registered" }, { value: "guest", label: "Guest" }], matches: (enquiry, value) => Boolean(enquiry.userId) === (value === "registered") },
  ];
}

export function EnquiriesTable() {
  const { state, refresh } = useServerData(getEnquiries);
  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <RecordsPageHeader title="Enquiries" description="Track customer enquiries and view every product included in a request." sample={false} />
        <Button variant="outline" disabled={state.status === "loading"} onClick={refresh}>Refresh</Button>
      </div>
      {state.status === "success" ? <RecordsTable data={state.data} columns={columns} entityName="enquiries" searchFields={enquirySearchFields(state.data)} />
        : <DirectoryState status={state.status} onRetry={refresh} resource="enquiries" />}
    </div>
  );
}

"use client";

import { createColumnHelper } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RecordDetails, RecordFields } from "@/components/records/record-details";
import { RecordsPageHeader, RecordsTable, type RecordFilter } from "@/components/records/records-table";
import type { RecordTableFeatures } from "@/components/records/table-features";
import { enquiryReference, enquiryStatusLabels, formatRecordDate } from "@/lib/records/format";
import { mockEnquiries, mockProducts } from "@/lib/records/mock-data";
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
            <TableHeader><TableRow><TableHead>Product</TableHead><TableHead>SKU</TableHead><TableHead>Category / type</TableHead></TableRow></TableHeader>
            <TableBody>{enquiry.products.map((product) => (
              <TableRow key={product.id}>
                <TableCell className="whitespace-normal font-medium">{product.name}</TableCell>
                <TableCell>{product.sku ?? "—"}</TableCell>
                <TableCell><p>{product.categoryName}</p><p className="text-xs text-muted-foreground">{product.productTypeName}</p></TableCell>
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

const filters: RecordFilter<EnquiryRecord>[] = [
  { id: "status", label: "Enquiry status", allLabel: "All statuses", options: Object.entries(enquiryStatusLabels).map(([value, label]) => ({ value, label })), matches: (enquiry, value) => enquiry.status === value },
  { id: "product", label: "Enquired product", allLabel: "All products", options: mockProducts.map((product) => ({ value: product.id, label: product.name })), matches: (enquiry, value) => enquiry.products.some((product) => product.id === value) },
  { id: "source", label: "Enquiry customer source", allLabel: "All customers", options: [{ value: "registered", label: "Registered" }, { value: "guest", label: "Guest" }], matches: (enquiry, value) => Boolean(enquiry.userId) === (value === "registered") },
];

function searchText(enquiry: EnquiryRecord) {
  return [enquiryReference(enquiry.id), enquiry.subject, enquiry.message, enquiry.name, enquiry.email, enquiry.phone, enquiry.companyName, ...enquiry.products.flatMap((product) => [product.name, product.sku])].join(" ");
}

export function EnquiriesTable() {
  return (
    <div className="min-w-0 space-y-6">
      <RecordsPageHeader title="Enquiries" description="Track customer enquiries and view every product included in a request." />
      <RecordsTable data={mockEnquiries} columns={columns} entityName="enquiries" searchPlaceholder="Search customer, subject, product…" searchText={searchText} filters={filters} />
    </div>
  );
}

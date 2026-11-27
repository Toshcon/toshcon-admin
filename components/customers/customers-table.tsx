"use client";

import { createColumnHelper } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { RecordDetails, RecordFields } from "@/components/records/record-details";
import { RecordsPageHeader, RecordsTable, type RecordFilter } from "@/components/records/records-table";
import type { RecordTableFeatures } from "@/components/records/table-features";
import { customerTypeLabels, formatRecordDate } from "@/lib/records/format";
import { mockCustomers } from "@/lib/records/mock-data";
import type { CustomerRecord } from "@/types/records";

function CustomerDetails({ customer }: { customer: CustomerRecord }) {
  return (
    <RecordDetails title="Customer details" description={customer.name} triggerLabel={`View customer ${customer.name}`}>
      <RecordFields fields={[
        { label: "Customer ID", value: customer.id, wide: true },
        { label: "Name", value: customer.name },
        { label: "Email", value: customer.email },
        { label: "Phone", value: customer.phone },
        { label: "Company", value: customer.companyName },
        { label: "Customer type", value: customerTypeLabels[customer.userType] },
        { label: "Other customer type", value: customer.otherUserType },
        { label: "Verification", value: customer.isVerified ? "Verified" : "Pending" },
        { label: "Account status", value: customer.isActive ? "Active" : "Inactive" },
        { label: "Loyalty points", value: customer.totalLoyaltyPoints.toLocaleString("en-IN") },
        { label: "Joined", value: formatRecordDate(customer.createdAt) },
        { label: "Updated", value: formatRecordDate(customer.updatedAt) },
      ]} />
    </RecordDetails>
  );
}

const column = createColumnHelper<RecordTableFeatures, CustomerRecord>();
const columns = column.columns([
  column.accessor("name", { header: "Customer", cell: ({ row }) => <div className="space-y-1"><p className="font-medium">{row.original.name}</p><p className="text-xs text-muted-foreground">{row.original.email}</p></div> }),
  column.accessor("companyName", { header: "Company / phone", cell: ({ row }) => <div className="space-y-1"><p>{row.original.companyName ?? "Individual"}</p><p className="text-xs text-muted-foreground">{row.original.phone ?? "No phone"}</p></div> }),
  column.accessor("userType", { header: "Type", cell: ({ row }) => <div className="space-y-1"><Badge variant="outline">{customerTypeLabels[row.original.userType]}</Badge>{row.original.otherUserType && <p className="text-xs text-muted-foreground">{row.original.otherUserType}</p>}</div> }),
  column.accessor("isVerified", { header: "Verification", sortFn: "basic", cell: ({ getValue }) => <Badge variant={getValue() ? "default" : "outline"}>{getValue() ? "Verified" : "Pending"}</Badge> }),
  column.accessor("totalLoyaltyPoints", { header: "Loyalty points", sortFn: "basic", cell: ({ getValue }) => <span className="tabular-nums">{getValue().toLocaleString("en-IN")}</span> }),
  column.accessor("isActive", { header: "Status", sortFn: "basic", cell: ({ getValue }) => <Badge variant={getValue() ? "default" : "outline"}>{getValue() ? "Active" : "Inactive"}</Badge> }),
  column.accessor("createdAt", { header: "Joined", cell: ({ getValue }) => formatRecordDate(getValue()) }),
  column.display({ id: "actions", header: "Details", cell: ({ row }) => <CustomerDetails customer={row.original} /> }),
]);

const filters: RecordFilter<CustomerRecord>[] = [
  { id: "type", label: "Customer type", allLabel: "All customer types", options: Object.entries(customerTypeLabels).map(([value, label]) => ({ value, label })), matches: (customer, value) => customer.userType === value },
  { id: "verification", label: "Customer verification", allLabel: "All verification", options: [{ value: "verified", label: "Verified" }, { value: "pending", label: "Pending" }], matches: (customer, value) => customer.isVerified === (value === "verified") },
  { id: "status", label: "Customer account status", allLabel: "All statuses", options: [{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }], matches: (customer, value) => customer.isActive === (value === "active") },
];

function searchText(customer: CustomerRecord) {
  return [customer.name, customer.email, customer.phone, customer.companyName, customerTypeLabels[customer.userType], customer.otherUserType].join(" ");
}

export function CustomersTable() {
  return (
    <div className="min-w-0 space-y-6">
      <RecordsPageHeader title="Customers" description="View customer accounts, business types, verification, and loyalty points." />
      <RecordsTable data={mockCustomers} columns={columns} entityName="customers" searchPlaceholder="Search name, email, company…" searchText={searchText} filters={filters} />
    </div>
  );
}

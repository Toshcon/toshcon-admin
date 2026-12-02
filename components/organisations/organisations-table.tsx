"use client";

import { createColumnHelper } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RecordsPageHeader, RecordsTable, type RecordFilter } from "@/components/records/records-table";
import type { RecordTableFeatures } from "@/components/records/table-features";
import { OrganisationDetails } from "@/components/organisations/organisation-details";
import { DirectoryState } from "@/components/users/directory-state";
import { useOrganisations } from "@/hooks/use-organisations";
import { formatRecordDate } from "@/lib/records/format";
import type { OrganisationRecord } from "@/validations";

const column = createColumnHelper<RecordTableFeatures, OrganisationRecord>();
const columns = column.columns([
  column.accessor("name", { header: "Organisation", cell: ({ row }) => <div className="space-y-1"><p className="font-medium">{row.original.name}</p><p className="text-xs text-muted-foreground">{row.original.email ?? "No email"}</p></div> }),
  column.accessor("gstNumber", { header: "GST number", cell: ({ getValue }) => getValue() ?? "—" }),
  column.accessor("phone", { header: "Phone", cell: ({ getValue }) => getValue() ?? "—" }),
  column.accessor("city", { header: "City / state", cell: ({ row }) => [row.original.city, row.original.state].filter(Boolean).join(", ") || "—" }),
  column.accessor("isVerified", { header: "Verification", sortFn: "basic", cell: ({ getValue }) => <Badge variant={getValue() ? "default" : "outline"}>{getValue() ? "Verified" : "Pending"}</Badge> }),
  column.accessor("isActive", { header: "Status", sortFn: "basic", cell: ({ getValue }) => <Badge variant={getValue() ? "default" : "outline"}>{getValue() ? "Active" : "Inactive"}</Badge> }),
  column.accessor("createdAt", { header: "Created", cell: ({ getValue }) => formatRecordDate(getValue()) }),
  column.display({ id: "actions", header: "Details", cell: ({ row }) => <OrganisationDetails organisation={row.original} /> }),
]);

const filters: RecordFilter<OrganisationRecord>[] = [
  { id: "verification", label: "Organisation verification", allLabel: "All verification", options: [{ value: "verified", label: "Verified" }, { value: "pending", label: "Pending" }], matches: (organisation, value) => organisation.isVerified === (value === "verified") },
  { id: "status", label: "Organisation status", allLabel: "All statuses", options: [{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }], matches: (organisation, value) => organisation.isActive === (value === "active") },
];

function searchText(organisation: OrganisationRecord) {
  return [organisation.name, organisation.gstNumber, organisation.email, organisation.phone, organisation.address, organisation.city, organisation.state, organisation.pincode, organisation.country].join(" ");
}

export function OrganisationsTable() {
  const { state, refresh } = useOrganisations();

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <RecordsPageHeader title="Organisations" description="View organisation details, GST information, contacts, verification, and account status." sample={false} />
        <Button variant="outline" disabled={state.status === "loading"} onClick={refresh}>Refresh</Button>
      </div>
      {state.status === "success"
        ? <RecordsTable data={state.data} columns={columns} entityName="organisations" searchPlaceholder="Search organisation, GST, city…" searchText={searchText} filters={filters} />
        : <DirectoryState status={state.status} onRetry={refresh} resource="organisations" />}
    </div>
  );
}

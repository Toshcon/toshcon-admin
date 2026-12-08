"use client";

import { createColumnHelper } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RecordsPageHeader, RecordsTable, type RecordSearchField } from "@/components/records/records-table";
import type { RecordTableFeatures } from "@/components/records/table-features";
import { OrganisationDetails } from "@/components/organisations/organisation-details";
import { DirectoryState } from "@/components/users/directory-state";
import { useOrganisations } from "@/hooks/use-organisations";
import { formatRecordDate } from "@/lib/records/format";
import type { OrganisationRecord } from "@/validations";
import { useEffect, useState } from "react";

const column = createColumnHelper<RecordTableFeatures, OrganisationRecord>();
const columns = column.columns([
  column.accessor("name", { header: "Organisation", cell: ({ row }) => <div className="space-y-1"><p className="font-medium">{row.original.name}</p><p className="text-xs text-muted-foreground">{row.original.email ?? "No email"}</p></div> }),
  column.accessor("gstNumber", { header: "GST number", cell: ({ getValue }) => getValue() ?? "—" }),
  column.accessor("phone", { header: "Phone", cell: ({ getValue }) => getValue() ?? "—" }),
  column.accessor("city", { header: "City / state", cell: ({ row }) => [row.original.city, row.original.state].filter(Boolean).join(", ") || "—" }),
  column.accessor("approvalStatus", { header: "Approval", cell: ({ getValue }) => <Badge variant={getValue() === "approved" ? "default" : getValue() === "rejected" ? "destructive" : "outline"}>{getValue() === "approved" ? "Approved" : getValue() === "rejected" ? "Rejected" : "Pending"}</Badge> }),
  column.accessor("isActive", { header: "Status", sortFn: "basic", cell: ({ getValue }) => <Badge variant={getValue() ? "default" : "outline"}>{getValue() ? "Active" : "Inactive"}</Badge> }),
  column.accessor("createdAt", { header: "Created", cell: ({ getValue }) => formatRecordDate(getValue()) }),
  column.display({ id: "actions", header: "Details", cell: ({ row }) => <OrganisationDetails organisation={row.original} /> }),
]);

function textField(id: string, label: string, getValue: (organisation: OrganisationRecord) => string | null): RecordSearchField<OrganisationRecord> {
  return { id, label, type: "text", matches: (organisation, value) => (getValue(organisation) ?? "").toLowerCase().includes(value.toLowerCase()) };
}

const searchFields: RecordSearchField<OrganisationRecord>[] = [
  textField("id", "Organisation ID", (organisation) => organisation.id),
  textField("name", "Organisation name", (organisation) => organisation.name),
  textField("gst", "GST number", (organisation) => organisation.gstNumber),
  textField("email", "Organisation email", (organisation) => organisation.email),
  textField("phone", "Organisation phone", (organisation) => organisation.phone),
  textField("city", "City", (organisation) => organisation.city),
  textField("state", "State", (organisation) => organisation.state),
  textField("pincode", "Pincode", (organisation) => organisation.pincode),
  textField("country", "Country", (organisation) => organisation.country),
  { id: "approval", label: "Organisation approval", type: "select", options: [{ value: "approved", label: "Approved" }, { value: "pending", label: "Pending" }, { value: "rejected", label: "Rejected" }], matches: (organisation, value) => organisation.approvalStatus === value },
  { id: "status", label: "Organisation status", type: "select", options: [{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }], matches: (organisation, value) => organisation.isActive === (value === "active") },
];

export function OrganisationsTable() {
  const { state, refresh } = useOrganisations();
  const [notice, setNotice] = useState("");
  useEffect(() => {
    const update = (event: Event) => setNotice((event as CustomEvent<string>).detail);
    window.addEventListener("organisation-decision", update);
    return () => window.removeEventListener("organisation-decision", update);
  }, []);

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <RecordsPageHeader title="Organisations" description="View organisation details, GST information, contacts, verification, and account status." sample={false} />
        <Button variant="outline" disabled={state.status === "loading"} onClick={refresh}>Refresh</Button>
      </div>
      {notice && <p role="status" className="rounded-lg border p-3 text-sm">{notice}</p>}
      {state.status === "success"
        ? <RecordsTable data={state.data} columns={columns} entityName="organisations" searchFields={searchFields} />
        : <DirectoryState status={state.status} onRetry={refresh} resource="organisations" />}
    </div>
  );
}

"use client";

import { createColumnHelper } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RecordsPageHeader, RecordsTable, type RecordFilter } from "@/components/records/records-table";
import type { RecordTableFeatures } from "@/components/records/table-features";
import { DirectoryState } from "@/components/users/directory-state";
import { UserDetails } from "@/components/users/user-details";
import { useUsers } from "@/hooks/use-users";
import { customerTypeLabels, formatRecordDate } from "@/lib/records/format";
import type { UserRecord } from "@/validations";

const column = createColumnHelper<RecordTableFeatures, UserRecord>();
const columns = column.columns([
  column.accessor("name", { header: "User", cell: ({ row }) => <div className="space-y-1"><p className="font-medium">{row.original.name}</p><p className="text-xs text-muted-foreground">{row.original.email}</p></div> }),
  column.accessor("mobileNumber", { header: "Mobile", cell: ({ getValue }) => getValue() ?? "—" }),
  column.accessor((user) => user.organisation?.name, { id: "organisation", header: "Organisation", cell: ({ getValue }) => getValue() ?? "No organisation" }),
  column.accessor("userType", { header: "User type", cell: ({ row }) => <div className="space-y-1"><Badge variant="outline">{customerTypeLabels[row.original.userType]}</Badge>{row.original.otherUserType && <p className="text-xs text-muted-foreground">{row.original.otherUserType}</p>}</div> }),
  column.accessor("isAccountVerified", { header: "Account verification", cell: () => <Badge variant="outline">Pending</Badge> }),
  column.accessor("isEmailVerified", { header: "Email verified", sortFn: "basic", cell: ({ getValue }) => getValue() ? "Yes" : "No" }),
  column.accessor("isMobileNumberVerified", { header: "Mobile verified", sortFn: "basic", cell: ({ getValue }) => getValue() ? "Yes" : "No" }),
  column.accessor("createdAt", { header: "Joined", cell: ({ getValue }) => formatRecordDate(getValue()) }),
  column.display({ id: "actions", header: "Details", cell: ({ row }) => <UserDetails user={row.original} /> }),
]);

const filters: RecordFilter<UserRecord>[] = [
  { id: "type", label: "Requested user type", allLabel: "All user types", options: Object.entries(customerTypeLabels).map(([value, label]) => ({ value, label })), matches: (user, value) => user.userType === value },
  { id: "status", label: "User account status", allLabel: "All statuses", options: [{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }], matches: (user, value) => user.isActive === (value === "active") },
];

function searchText(user: UserRecord) {
  return [user.id, user.name, user.email, user.mobileNumber, user.organisation?.name, user.organisationRole, customerTypeLabels[user.userType], user.otherUserType].join(" ");
}

export function UserRequestsTable() {
  const { state, refresh } = useUsers();
  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <RecordsPageHeader title="User request" description="User accounts awaiting account verification. View contact verification and linked organisation details." sample={false} />
        <Button variant="outline" disabled={state.status === "loading"} onClick={refresh}>Refresh</Button>
      </div>
      {state.status === "success"
        ? <RecordsTable data={state.data.filter((user) => !user.isAccountVerified)} columns={columns} entityName="user requests" searchPlaceholder="Search name, email, organisation…" searchText={searchText} filters={filters} />
        : <DirectoryState status={state.status} onRetry={refresh} resource="user requests" />}
    </div>
  );
}

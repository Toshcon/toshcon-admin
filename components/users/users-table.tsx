"use client";

import { createColumnHelper } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  RecordsPageHeader,
  RecordsTable,
  type RecordSearchField,
} from "@/components/records/records-table";
import type { RecordTableFeatures } from "@/components/records/table-features";
import { DirectoryState } from "@/components/users/directory-state";
import { UserDetails } from "@/components/users/user-details";
import { useUsers } from "@/hooks/use-users";
import { customerTypeLabels, formatRecordDate } from "@/lib/records/format";
import type { UserRecord } from "@/validations";

const column = createColumnHelper<RecordTableFeatures, UserRecord>();
const columns = column.columns([
  column.accessor("name", {
    header: "User",
    cell: ({ row }) => (
      <div className="space-y-1">
        <p className="font-medium">{row.original.name}</p>
        <p className="text-xs text-muted-foreground">{row.original.email}</p>
      </div>
    ),
  }),
  column.accessor("mobileNumber", {
    header: "Mobile",
    cell: ({ getValue }) => getValue() ?? "—",
  }),
  column.accessor((user) => user.organisation?.name, {
    id: "organisation",
    header: "Organisation",
    cell: ({ row }) => (
      <div className="space-y-1">
        <p>{row.original.organisation?.name ?? "No organisation"}</p>
        <p className="text-xs text-muted-foreground capitalize">
          {row.original.organisationRole}
        </p>
      </div>
    ),
  }),
  column.accessor("userType", {
    header: "Type",
    cell: ({ row }) => (
      <div className="space-y-1">
        <Badge variant="outline">
          {customerTypeLabels[row.original.userType]}
        </Badge>
        {row.original.otherUserType && (
          <p className="text-xs text-muted-foreground">
            {row.original.otherUserType}
          </p>
        )}
      </div>
    ),
  }),
  column.accessor("isAccountVerified", {
    header: "Account verification",
    sortFn: "basic",
    cell: ({ getValue }) => (
      <Badge variant={getValue() ? "default" : "outline"}>
        {getValue() ? "Verified" : "Pending"}
      </Badge>
    ),
  }),
  column.accessor("isEmailVerified", {
    header: "Email verified",
    sortFn: "basic",
    cell: ({ getValue }) => (getValue() ? "Yes" : "No"),
  }),
  column.accessor("isMobileNumberVerified", {
    header: "Mobile verified",
    sortFn: "basic",
    cell: ({ getValue }) => (getValue() ? "Yes" : "No"),
  }),
  column.accessor("totalLoyaltyPoints", {
    header: "Loyalty points",
    sortFn: "basic",
    cell: ({ getValue }) => getValue().toLocaleString("en-IN"),
  }),
  column.accessor("isActive", {
    header: "Status",
    sortFn: "basic",
    cell: ({ getValue }) => (
      <Badge variant={getValue() ? "default" : "outline"}>
        {getValue() ? "Active" : "Inactive"}
      </Badge>
    ),
  }),
  column.accessor("createdAt", {
    header: "Joined",
    cell: ({ getValue }) => formatRecordDate(getValue()),
  }),
  column.display({
    id: "actions",
    header: "Details",
    cell: ({ row }) => <UserDetails user={row.original} />,
  }),
]);

function textField(id: string, label: string, getValue: (user: UserRecord) => string | null): RecordSearchField<UserRecord> {
  return { id, label, type: "text", matches: (user, value) => (getValue(user) ?? "").toLowerCase().includes(value.toLowerCase()) };
}

function choiceField(id: string, label: string, options: { value: string; label: string }[], getValue: (user: UserRecord) => string): RecordSearchField<UserRecord> {
  return { id, label, type: "select", options, matches: (user, value) => getValue(user) === value };
}

const verificationOptions = [{ value: "verified", label: "Verified" }, { value: "pending", label: "Pending" }];

const userSearchFields: RecordSearchField<UserRecord>[] = [
  textField("id", "User ID", (user) => user.id),
  textField("name", "Name", (user) => user.name),
  textField("email", "Email", (user) => user.email),
  textField("mobile", "Mobile number", (user) => user.mobileNumber),
  choiceField("type", "User type", Object.entries(customerTypeLabels).map(([value, label]) => ({ value, label })), (user) => user.userType),
  choiceField("accountVerification", "Account verification", verificationOptions, (user) => user.isAccountVerified ? "verified" : "pending"),
  choiceField("emailVerification", "Email verification", verificationOptions, (user) => user.isEmailVerified ? "verified" : "pending"),
  choiceField("mobileVerification", "Mobile verification", verificationOptions, (user) => user.isMobileNumberVerified ? "verified" : "pending"),
  choiceField("status", "Account status", [{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }], (user) => user.isActive ? "active" : "inactive"),
  textField("organisation", "Organisation", (user) => user.organisation?.name ?? null),
];

export function UsersTable({ organisationId }: { organisationId?: string } = {}) {
  const { state, refresh } = useUsers();
  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        {organisationId ? (
          <div className="space-y-2">
            <h2 className="text-xl font-semibold tracking-tight">Organisation users</h2>
            <p className="text-sm text-muted-foreground">View accounts associated with this organisation.</p>
          </div>
        ) : (
          <RecordsPageHeader
            title="Users"
            description="View user accounts, verification, loyalty points, and linked organisations."
            sample={false}
          />
        )}
        <Button
          variant="outline"
          disabled={state.status === "loading"}
          onClick={refresh}
        >
          Refresh
        </Button>
      </div>
      {state.status === "success" ? (
        <RecordsTable
          data={organisationId ? state.data.filter((user) => user.organisationId === organisationId) : state.data}
          columns={columns}
          entityName="users"
          searchFields={userSearchFields}
        />
      ) : (
        <DirectoryState
          status={state.status}
          onRetry={refresh}
          resource="users"
        />
      )}
    </div>
  );
}

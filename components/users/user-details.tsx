"use client";

import { RecordDetails, RecordFields } from "@/components/records/record-details";
import { OrganisationFields } from "@/components/organisations/organisation-details";
import { customerTypeLabels, formatRecordDate } from "@/lib/records/format";
import type { UserRecord } from "@/validations";
import { UserApproval } from "@/components/users/user-approval";

export function UserDetails({ user }: { user: UserRecord }) {
  return (
    <RecordDetails title="User details" description={user.name} triggerLabel={`View user ${user.name}`}>
      <RecordFields fields={[
        { label: "User ID", value: user.id, wide: true },
        { label: "Name", value: user.name },
        { label: "Email", value: user.email },
        { label: "Mobile number", value: user.mobileNumber },
        { label: "User type", value: customerTypeLabels[user.userType] },
        { label: "Other user type", value: user.otherUserType },
        { label: "Account verification", value: user.isAccountVerified ? "Verified" : "Pending" },
        { label: "Email verification", value: user.isEmailVerified ? "Verified" : "Pending" },
        { label: "Mobile verification", value: user.isMobileNumberVerified ? "Verified" : "Pending" },
        { label: "Account status", value: user.isActive ? "Active" : "Inactive" },
        { label: "Loyalty points", value: user.totalLoyaltyPoints.toLocaleString("en-IN") },
        { label: "Organisation role", value: user.organisationRole },
        { label: "Joined", value: formatRecordDate(user.createdAt) },
        { label: "Updated", value: formatRecordDate(user.updatedAt) },
      ]} />
      <section className="space-y-4 border-t pt-4" aria-label="Linked organisation">
        <h3 className="font-medium">Organisation</h3>
        {user.organisation ? <OrganisationFields organisation={user.organisation} /> : <p className="text-sm text-muted-foreground">No linked organisation.</p>}
      </section>
      {user.userType === "dealer" && <UserApproval user={user} />}
    </RecordDetails>
  );
}

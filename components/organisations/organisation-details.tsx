"use client";

import Link from "next/link";
import { RecordFields } from "@/components/records/record-details";
import { buttonVariants } from "@/components/ui/button";
import { formatRecordDate } from "@/lib/records/format";
import type { OrganisationRecord } from "@/validations";

export function OrganisationFields({ organisation }: { organisation: OrganisationRecord }) {
  return <RecordFields fields={[
    { label: "Organisation ID", value: organisation.id, wide: true },
    { label: "Organisation name", value: organisation.name },
    { label: "GST number", value: organisation.gstNumber },
    { label: "Organisation email", value: organisation.email },
    { label: "Organisation phone", value: organisation.phone },
    { label: "Address", value: organisation.address, wide: true },
    { label: "City", value: organisation.city },
    { label: "State", value: organisation.state },
    { label: "Pincode", value: organisation.pincode },
    { label: "Country", value: organisation.country },
    { label: "Organisation approval", value: organisation.approvalStatus },
    { label: "Rejection reason", value: organisation.rejectionReason, wide: true },
    { label: "Organisation status", value: organisation.isActive ? "Active" : "Inactive" },
    { label: "Created", value: formatRecordDate(organisation.createdAt) },
    { label: "Updated", value: formatRecordDate(organisation.updatedAt) },
  ]} />;
}

export function OrganisationDetails({ organisation }: { organisation: OrganisationRecord }) {
  return <Link href={`/organisations/${organisation.id}`} aria-label={`View organisation ${organisation.name}`} className={buttonVariants({ variant: "outline", size: "sm" })}>View</Link>;
}

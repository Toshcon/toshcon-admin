import type { CustomerType } from "@/types/dashboard";
import type { EnquiryRecordStatus } from "@/types/records";

export const customerTypeLabels: Record<CustomerType, string> = {
  normal: "Normal",
  dealer: "Dealer",
  oem: "OEM",
  epc: "EPC",
  other: "Other",
};

export const enquiryStatusLabels: Record<EnquiryRecordStatus, string> = {
  new: "New",
  in_progress: "In progress",
  resolved: "Resolved",
  closed: "Closed",
};

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const priceFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

export function formatRecordDate(value: string) {
  return dateFormatter.format(new Date(value));
}

export function formatPrice(value: string | number) {
  return priceFormatter.format(Number(value));
}

export function enquiryReference(id: string) {
  return `ENQ-${id.slice(-4)}`;
}

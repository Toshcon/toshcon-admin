import { adminClient } from "@/lib/axios/admin-client";
import { enquiriesResponseSchema } from "@/validations/enquiry.schema";
import { enquiryAnalyticsResponseSchema } from "@/validations/enquiry-analytics.schema";
import { APIS } from "@/constants/apis";
import type { EnquiryPeriod, TrendInterval } from "@/types/dashboard";

export async function getEnquiries(signal?: AbortSignal) {
  const { data } = await adminClient.get<unknown>("/enquiries", { signal });
  return enquiriesResponseSchema.parse(data).data;
}

export async function getEnquiryAnalytics(days: EnquiryPeriod, interval: TrendInterval, signal?: AbortSignal) {
  const { data } = await adminClient.get<unknown>(APIS.admin.enquiries.analytics, { params: { days, interval }, signal });
  return enquiryAnalyticsResponseSchema.parse(data).data;
}

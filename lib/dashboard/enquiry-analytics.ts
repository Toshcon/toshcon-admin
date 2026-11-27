import {
  differenceInCalendarDays,
  eachDayOfInterval,
  format,
  parseISO,
  startOfMonth,
  startOfWeek,
  subDays,
} from "date-fns";
import type {
  CustomerType,
  DashboardEnquiry,
  EnquiryAnalytics,
  EnquiryPeriod,
  EnquiryStatus,
  TrendInterval,
} from "@/types/dashboard";

const statusLabels: Record<EnquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  quotation_sent: "Quotation sent",
  won: "Won",
  lost: "Lost",
};

const customerLabels: Record<CustomerType, string> = {
  normal: "Normal",
  dealer: "Dealer",
  oem: "OEM",
  epc: "EPC",
  other: "Other",
};

function trendDate(date: Date, interval: TrendInterval) {
  const bucket = interval === "monthly" ? startOfMonth(date) :
    interval === "weekly" ? startOfWeek(date, { weekStartsOn: 1 }) : date;
  return format(bucket, "yyyy-MM-dd");
}

export function getEnquiryAnalytics(
  enquiries: DashboardEnquiry[],
  { days, interval, asOf }: {
    days: EnquiryPeriod;
    interval: TrendInterval;
    asOf: string;
  },
): EnquiryAnalytics {
  const end = parseISO(asOf);
  const start = subDays(end, days - 1);
  const startDate = format(start, "yyyy-MM-dd");
  const filtered = enquiries.filter(
    (enquiry) => enquiry.createdAt >= startDate && enquiry.createdAt <= asOf,
  );
  const trend = new Map<string, number>();
  const statusCounts = new Map<EnquiryStatus, number>();
  const customerCounts = new Map<CustomerType, number>();
  const productCounts = new Map<string, { label: string; count: number }>();
  const ageing = [
    { label: "0–2 days", count: 0 },
    { label: "3–7 days", count: 0 },
    { label: "8–14 days", count: 0 },
    { label: "15+ days", count: 0 },
  ];

  // Seed every time bucket so days with no enquiries still appear as zero.
  for (const day of eachDayOfInterval({ start, end })) {
    trend.set(trendDate(day, interval), 0);
  }

  let open = 0;

  for (const enquiry of filtered) {
    const bucket = trendDate(parseISO(enquiry.createdAt), interval);
    trend.set(bucket, (trend.get(bucket) ?? 0) + 1);
    statusCounts.set(enquiry.status, (statusCounts.get(enquiry.status) ?? 0) + 1);
    customerCounts.set(enquiry.customerType, (customerCounts.get(enquiry.customerType) ?? 0) + 1);

    const product = productCounts.get(enquiry.product.id) ?? { label: enquiry.product.name, count: 0 };
    product.count++;
    productCounts.set(enquiry.product.id, product);

    const isClosed = enquiry.status === "won" || enquiry.status === "lost";
    if (!isClosed) {
      open++;
      const age = differenceInCalendarDays(end, parseISO(enquiry.createdAt));
      const bucketIndex = age <= 2 ? 0 : age <= 7 ? 1 : age <= 14 ? 2 : 3;
      ageing[bucketIndex].count++;
    }
  }

  return {
    startDate,
    endDate: asOf,
    total: filtered.length,
    open,
    closed: filtered.length - open,
    overdue: ageing[3].count,
    trend: [...trend].map(([date, count]) => ({ date, count })),
    statuses: Object.entries(statusLabels).map(([key, label]) => ({
      label,
      count: statusCounts.get(key as EnquiryStatus) ?? 0,
    })),
    customerTypes: Object.entries(customerLabels).map(([key, label]) => ({
      label,
      count: customerCounts.get(key as CustomerType) ?? 0,
    })),
    products: [...productCounts.values()]
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
      .slice(0, 10),
    ageing,
  };
}

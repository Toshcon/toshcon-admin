export type CustomerType = "normal" | "dealer" | "oem" | "epc" | "other";

export type TrendInterval = "daily" | "weekly" | "monthly";
export type EnquiryPeriod = 30 | 60 | 90;

export interface EnquiryCount {
  label: string;
  count: number;
}

export interface EnquiryTrendPoint {
  date: string;
  count: number;
}

export interface EnquiryAnalytics {
  startDate: string;
  endDate: string;
  timezone: "Asia/Kolkata";
  interval: TrendInterval;
  total: number;
  open: number;
  closed: number;
  overdue: number;
  trend: EnquiryTrendPoint[];
  statuses: EnquiryCount[];
  customerTypes: EnquiryCount[];
  products: EnquiryCount[];
  ageing: EnquiryCount[];
}

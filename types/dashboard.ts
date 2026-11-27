export type CustomerType = "normal" | "dealer" | "oem" | "epc" | "other";

export type EnquiryStatus =
  | "new"
  | "contacted"
  | "quotation_sent"
  | "won"
  | "lost";

export type TrendInterval = "daily" | "weekly" | "monthly";
export type EnquiryPeriod = 30 | 60 | 90;

export interface DashboardCustomerRequest {
  id: string;
  status: "pending" | "approved" | "rejected";
}

export interface DashboardEnquiry {
  id: string;
  createdAt: string;
  status: EnquiryStatus;
  customerType: CustomerType;
  product: { id: string; name: string };
}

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

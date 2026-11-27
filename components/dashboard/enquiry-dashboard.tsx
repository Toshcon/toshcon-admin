"use client";

import { useMemo, useState } from "react";
import { format, parseISO } from "date-fns";
import { RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EnquiryBreakdownChart } from "@/components/dashboard/enquiry-breakdown-chart";
import { EnquiryTrendChart } from "@/components/dashboard/enquiry-trend-chart";
import { getEnquiryAnalytics } from "@/lib/dashboard/enquiry-analytics";
import { createMockCustomerRequests } from "@/lib/dashboard/mock-customer-requests";
import { createMockEnquiries, MOCK_REFERENCE_DATE } from "@/lib/dashboard/mock-enquiries";
import type { EnquiryPeriod, TrendInterval } from "@/types/dashboard";

const periods = [
  { value: 30, label: "Last 30 days" },
  { value: 60, label: "Last 60 days" },
  { value: 90, label: "Last 90 days" },
];

export function EnquiryDashboard() {
  const [seed, setSeed] = useState(1);
  const [period, setPeriod] = useState<EnquiryPeriod>(30);
  const [interval, setInterval] = useState<TrendInterval>("daily");
  const enquiries = useMemo(() => createMockEnquiries(seed), [seed]);
  const pendingCustomerRequests = useMemo(
    () => createMockCustomerRequests(seed).filter((request) => request.status === "pending").length,
    [seed],
  );
  const analytics = useMemo(
    () => getEnquiryAnalytics(enquiries, { days: period, interval, asOf: MOCK_REFERENCE_DATE }),
    [enquiries, period, interval],
  );

  const metrics = [
    { label: "Total enquiries", value: analytics.total },
    { label: "Open enquiries", value: analytics.open },
    { label: "Open for 15+ days", value: analytics.overdue },
    { label: "Pending customer requests", value: pendingCustomerRequests },
  ];

  return (
    <section className="space-y-6" aria-label="Enquiry dashboard">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
            <Badge variant="outline">Sample data</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Enquiries created {format(parseISO(analytics.startDate), "d MMM")} – {format(parseISO(analytics.endDate), "d MMM yyyy")}.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select
            items={periods}
            value={period}
            onValueChange={(value) => {
              if (value === 30 || value === 60 || value === 90) setPeriod(value);
            }}
          >
            <SelectTrigger aria-label="Enquiry date range" className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {periods.map((item) => (
                <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={() => setSeed((value) => value + 1)}>
            <RefreshCw />
            Refresh sample data
          </Button>
        </div>
      </div>

      <p className="sr-only" role="status">Showing sample dataset {seed} for the last {period} days.</p>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {metrics.map((metric) => (
          <Card key={metric.label} size="sm">
            <CardHeader>
              <CardTitle className="text-sm font-normal text-muted-foreground">{metric.label}</CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-semibold tabular-nums">
              {metric.value.toLocaleString("en-IN")}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="min-w-0 xl:col-span-2">
          <EnquiryTrendChart data={analytics.trend} interval={interval} onIntervalChange={setInterval} total={analytics.total} />
        </div>
        <EnquiryBreakdownChart
          title="Enquiries by status"
          description="Track new enquiries through to won or lost."
          data={analytics.statuses}
          footer="Open enquiries include new, contacted, and quotation sent."
        />
        <EnquiryBreakdownChart
          title="Most enquired products"
          description="Top 10 products ranked by enquiry count."
          data={analytics.products}
          horizontal
          tall
          footer="Illustrative product names and enquiry counts."
        />
        <EnquiryBreakdownChart
          title="Customer type"
          description="Enquiries from all five customer segments."
          data={analytics.customerTypes}
          tall
          footer="Normal users, dealers, OEMs, EPCs, and Other."
        />
        <EnquiryBreakdownChart
          title="Enquiry ageing"
          description="Age of open enquiries created in the selected period."
          data={analytics.ageing}
          footer={`${analytics.overdue} open enquiries are 15 days old or older. Won and lost enquiries are excluded.`}
        />
      </div>
    </section>
  );
}

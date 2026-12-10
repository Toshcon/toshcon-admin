"use client";

import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui";
import { useCallback, useState } from "react";
import { format, parseISO } from "date-fns";
import { RefreshCw } from "lucide-react";
import { EnquiryBreakdownChart } from "@/components/dashboard/enquiry-breakdown-chart";
import { EnquiryTrendChart } from "@/components/dashboard/enquiry-trend-chart";
import { getEnquiryAnalytics } from "@/services/server/enquiries";
import { useServerData } from "@/hooks/use-server-data";
import { DirectoryState } from "@/components/users/directory-state";
import type { EnquiryPeriod, TrendInterval } from "@/types/dashboard";

const periods = [
  { value: 30, label: "Last 30 days" },
  { value: 60, label: "Last 60 days" },
  { value: 90, label: "Last 90 days" },
];

export function EnquiryDashboard() {
  const [period, setPeriod] = useState<EnquiryPeriod>(30);
  const [interval, setInterval] = useState<TrendInterval>("daily");
  // Remount the report when filters change, so old results cannot appear under new filters.
  return <EnquiryReport key={`${period}-${interval}`} period={period} interval={interval} onPeriodChange={setPeriod} onIntervalChange={setInterval} />;
}

function EnquiryReport({ period, interval, onPeriodChange, onIntervalChange }: {
  period: EnquiryPeriod;
  interval: TrendInterval;
  onPeriodChange: (period: EnquiryPeriod) => void;
  onIntervalChange: (interval: TrendInterval) => void;
}) {
  const load = useCallback((signal?: AbortSignal) => getEnquiryAnalytics(period, interval, signal), [period, interval]);
  const { state, refresh } = useServerData(load);
  const analytics = state.status === "success" ? state.data : null;

  const metrics = analytics ? [
    { label: "Total enquiries", value: analytics.total },
    { label: "Open enquiries", value: analytics.open },
    { label: "Open for 15+ days", value: analytics.overdue },
  ] : [];

  return (
    <section className="space-y-6" aria-label="Enquiry dashboard">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-semibold tracking-tight">Enquiries</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            {analytics ? <>Enquiries created {format(parseISO(analytics.startDate), "d MMM")} –{" "}
            {format(parseISO(analytics.endDate), "d MMM yyyy")} (India time).</>
            : `Enquiries created in the last ${period} days (India time).`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select
            items={periods}
            value={period}
            onValueChange={(value) => {
              if (value === 30 || value === 60 || value === 90)
                onPeriodChange(value);
            }}
          >
            <SelectTrigger aria-label="Enquiry date range" className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {periods.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            onClick={refresh}
            disabled={state.status === "loading"}
          >
            <RefreshCw />
            Refresh
          </Button>
        </div>
      </div>

      {state.status !== "success" && <DirectoryState status={state.status} onRetry={refresh} resource="enquiry analytics" />}

      {analytics && (
        <>
          {analytics.total === 0 && <p role="status" className="text-sm text-muted-foreground">No enquiries were created in the selected period.</p>}

          <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
            {metrics.map((metric) => (
              <Card key={metric.label} size="sm">
                <CardHeader>
                  <CardTitle className="text-sm font-normal text-muted-foreground">
                    {metric.label}
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-2xl font-semibold tabular-nums">
                  {metric.value.toLocaleString("en-IN")}
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <div className="min-w-0 xl:col-span-2">
              <EnquiryTrendChart
                data={analytics.trend}
                interval={interval}
                onIntervalChange={onIntervalChange}
                total={analytics.total}
              />
            </div>
            <EnquiryBreakdownChart
              title="Enquiries by status"
              description="Current status of enquiries created in the selected period."
              data={analytics.statuses}
              footer="New and in progress enquiries are open. Resolved and closed enquiries are excluded from ageing."
            />
            <EnquiryBreakdownChart
              title="Most enquired products"
              description="Top 10 products ranked by enquiry count."
              data={analytics.products}
              horizontal
              tall
              footer="Each product is counted once per enquiry, regardless of quantity. Multi-product enquiries can count toward several products."
            />
            <EnquiryBreakdownChart
              title="Customer type"
              description="Enquiries grouped by the customer's current account type."
              data={analytics.customerTypes}
              tall
              footer="Unknown includes guest enquiries and enquiries whose customer account was deleted."
            />
            <EnquiryBreakdownChart
              title="Enquiry ageing"
              description="Age of open enquiries created in the selected period."
              data={analytics.ageing}
              footer={`${analytics.overdue} open enquiries are 15 days old or older. Resolved and closed enquiries are excluded.`}
            />
          </div>
        </>
      )}
    </section>
  );
}

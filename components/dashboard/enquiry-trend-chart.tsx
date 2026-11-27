"use client";

import { format, parseISO } from "date-fns";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { ChartCard } from "@/components/dashboard/chart-card";
import type { EnquiryTrendPoint, TrendInterval } from "@/types/dashboard";

const chartConfig = {
  count: { label: "Enquiries", color: "var(--chart-4)" },
} satisfies ChartConfig;

// Wait for the measured width instead of animating at the SSR fallback size.
const initialDimension = { width: -1, height: 288 } as const;

const intervals = [
  { value: "daily", label: "Daily", description: "day" },
  { value: "weekly", label: "Weekly", description: "week" },
  { value: "monthly", label: "Monthly", description: "month" },
] as const;

export function EnquiryTrendChart({
  data,
  interval,
  onIntervalChange,
  total,
}: {
  data: EnquiryTrendPoint[];
  interval: TrendInterval;
  onIntervalChange: (interval: TrendInterval) => void;
  total: number;
}) {
  const grouping = intervals.find((item) => item.value === interval)?.description;

  return (
    <ChartCard
      title="Enquiry trend"
      description={`Enquiries grouped by ${grouping} in the selected period.`}
      action={
        <ButtonGroup aria-label="Enquiry trend interval">
          {intervals.map((item) => (
            <Button
              key={item.value}
              size="sm"
              variant={interval === item.value ? "default" : "outline"}
              aria-pressed={interval === item.value}
              onClick={() => onIntervalChange(item.value)}
            >
              {item.label}
            </Button>
          ))}
        </ButtonGroup>
      }
      footer={`${total.toLocaleString("en-IN")} enquiries in the selected period.`}
    >
      <ChartContainer
        config={chartConfig}
        className="aspect-auto h-72 w-full"
        initialDimension={initialDimension}
      >
        <LineChart accessibilityLayer data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="date"
            tickLine={false}
            axisLine={false}
            tickMargin={10}
            minTickGap={24}
            height={40}
            tickFormatter={(value: string) => format(parseISO(value), interval === "monthly" ? "MMM" : "d MMM")}
          />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={34} />
          <ChartTooltip
            content={
              <ChartTooltipContent
                labelFormatter={(value) => {
                  const label = format(parseISO(String(value)), interval === "monthly" ? "MMMM yyyy" : "d MMM yyyy");
                  return interval === "weekly" ? `Week of ${label}` : label;
                }}
              />
            }
          />
          <Line
            dataKey="count"
            type="monotone"
            stroke="var(--color-count)"
            strokeWidth={2}
            dot={data.length <= 4}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ChartContainer>
    </ChartCard>
  );
}

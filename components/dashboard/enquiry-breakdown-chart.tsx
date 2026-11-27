"use client";

import type { ReactNode } from "react";
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { ChartCard } from "@/components/dashboard/chart-card";
import type { EnquiryCount } from "@/types/dashboard";

const chartConfig = {
  count: { label: "Enquiries", color: "var(--chart-4)" },
} satisfies ChartConfig;

export function EnquiryBreakdownChart({
  title,
  description,
  data,
  horizontal = false,
  tall = false,
  footer,
}: {
  title: string;
  description: string;
  data: EnquiryCount[];
  horizontal?: boolean;
  tall?: boolean;
  footer?: ReactNode;
}) {
  return (
    <ChartCard title={title} description={description} footer={footer}>
      <ChartContainer
        config={chartConfig}
        className={tall ? "aspect-auto h-96 w-full" : "aspect-auto h-72 w-full"}
      >
        <BarChart
          accessibilityLayer
          data={data}
          layout={horizontal ? "vertical" : "horizontal"}
          margin={{ top: 8, right: horizontal ? 36 : 8, left: 0, bottom: 0 }}
        >
          <CartesianGrid horizontal={!horizontal} vertical={horizontal} />
          {horizontal ? (
            <>
              <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} />
              <YAxis
                type="category"
                dataKey="label"
                width={132}
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tick={{ fontSize: 11 }}
                tickFormatter={(value: string) => value.length > 20 ? `${value.slice(0, 19)}…` : value}
              />
            </>
          ) : (
            <>
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tickMargin={10}
                interval={0}
                height={40}
                tick={{ fontSize: 11 }}
                tickFormatter={(value: string) => value === "Quotation sent" ? "Quote sent" : value}
              />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={34} />
            </>
          )}
          <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
          <Bar
            dataKey="count"
            fill="var(--color-count)"
            radius={horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0]}
            maxBarSize={horizontal ? 22 : 48}
          >
            {horizontal && (
              <LabelList dataKey="count" position="right" offset={8} className="fill-foreground" fontSize={11} />
            )}
          </Bar>
        </BarChart>
      </ChartContainer>
    </ChartCard>
  );
}

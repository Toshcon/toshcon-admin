import { z } from "zod";

const countSchema = z.object({ label: z.string(), count: z.number().int().nonnegative() });
export const enquiryAnalyticsResponseSchema = z.object({
  data: z.object({
    startDate: z.iso.date(), endDate: z.iso.date(), timezone: z.literal("Asia/Kolkata"),
    interval: z.enum(["daily", "weekly", "monthly"]),
    total: z.number().int().nonnegative(), open: z.number().int().nonnegative(),
    closed: z.number().int().nonnegative(), overdue: z.number().int().nonnegative(),
    trend: z.array(z.object({ date: z.iso.date(), count: z.number().int().nonnegative() })),
    statuses: z.array(countSchema), customerTypes: z.array(countSchema),
    products: z.array(countSchema), ageing: z.array(countSchema),
  }),
});

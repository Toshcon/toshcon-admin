import { z } from "zod";

export const enquirySchema = z.object({
  id: z.uuid(), userId: z.uuid().nullable(), name: z.string(), email: z.string(),
  phone: z.string().nullable(), companyName: z.string().nullable(),
  subject: z.string(), message: z.string(), status: z.enum(["new", "in_progress", "resolved", "closed"]),
  createdAt: z.iso.datetime({ offset: true }), updatedAt: z.iso.datetime({ offset: true }),
  products: z.array(z.object({
    id: z.uuid(), name: z.string(), sku: z.string().nullable(),
    categoryName: z.string(), productTypeName: z.string(), quantity: z.number().int().positive(),
  })),
});
export const enquiriesResponseSchema = z.object({ data: z.array(enquirySchema) });

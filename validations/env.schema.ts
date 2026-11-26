import { z } from "zod";

const httpUrl = z
  .string()
  .trim()
  .url("Must be a valid URL")
  .refine((value) => /^https?:\/\//.test(value), {
    message: "Must use http:// or https://",
  });

export const envSchema = z.object({
  NEXT_PUBLIC_SERVER_BASE_URL: httpUrl,
  NEXT_PUBLIC_ZOHO_BASE_URL: httpUrl,
});

export type Env = z.infer<typeof envSchema>;

import "server-only";
import { z } from "zod";

const schema = z.object({ AUTH_SECRET: z.string().min(32) });

export function adminAuthSecret() {
  const result = schema.safeParse({ AUTH_SECRET: process.env.AUTH_SECRET });
  if (!result.success) throw new Error("Set AUTH_SECRET to at least 32 characters in the admin environment.");
  return result.data.AUTH_SECRET;
}

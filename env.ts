import { envSchema, type Env } from "@/validations";

// Next.js loads .env. Use explicit references so public values are bundled
// correctly for the browser before validating them together.
const result = envSchema.safeParse({
  NEXT_PUBLIC_SERVER_BASE_URL: process.env.NEXT_PUBLIC_SERVER_BASE_URL,
  NEXT_PUBLIC_ZOHO_BASE_URL: process.env.NEXT_PUBLIC_ZOHO_BASE_URL,
});

if (!result.success) {
  const errors = result.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("\n");

  throw new Error(`Invalid environment variables. Check admin/.env:\n${errors}`);
}

export type { Env } from "@/validations";
export const env: Readonly<Env> = Object.freeze(result.data);

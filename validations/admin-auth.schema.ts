import { z } from "zod";

export const adminChallengeSchema = z.strictObject({
  name: z.enum(["SMS_MFA", "SOFTWARE_TOKEN_MFA", "EMAIL_OTP", "SMS_OTP", "NEW_PASSWORD_REQUIRED"]),
  session: z.string().min(1).max(4096), username: z.string().min(1).max(256),
});
export const adminLoginSchema = z.strictObject({ email: z.email().max(254), password: z.string().min(1).max(256).optional(),
  challenge: adminChallengeSchema.optional(), code: z.string().regex(/^\d{6}$/).optional(), newPassword: z.string().min(8).max(256).optional() });
export const adminLoginResponseSchema = z.object({ data: z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("challenge"), challenge: adminChallengeSchema }),
  z.object({ kind: z.literal("authenticated"), accessToken: z.string().min(1), expiresIn: z.number().positive().finite() }),
]) });
export type AdminChallenge = z.infer<typeof adminChallengeSchema>;

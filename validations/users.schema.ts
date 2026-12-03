import { z } from "zod";

const timestamps = {
  createdAt: z.iso.datetime({ offset: true }),
  updatedAt: z.iso.datetime({ offset: true }),
};

export const organisationSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  gstNumber: z.string().nullable(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  address: z.string().nullable(),
  state: z.string().nullable(),
  city: z.string().nullable(),
  pincode: z.string().nullable(),
  country: z.string().nullable(),
  isVerified: z.boolean(),
  approvalStatus: z.enum(["pending", "approved", "rejected"]),
  rejectionReason: z.string().nullable(),
  reviewedAt: z.iso.datetime({ offset: true }).nullable(),
  notificationSentAt: z.iso.datetime({ offset: true }).nullable(),
  isActive: z.boolean(),
  ...timestamps,
});

export const userSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  email: z.string(),
  mobileNumber: z.string().nullable(),
  userType: z.enum(["normal", "dealer", "oem", "epc", "other"]),
  otherUserType: z.string().nullable(),
  isEmailVerified: z.boolean(),
  isMobileNumberVerified: z.boolean(),
  isAccountVerified: z.boolean(),
  totalLoyaltyPoints: z.number().int(),
  isActive: z.boolean(),
  organisationId: z.uuid().nullable(),
  organisationRole: z.enum(["admin", "member", "invited"]).nullable(),
  organisation: organisationSchema.nullable(),
  ...timestamps,
});

export const usersResponseSchema = z.object({ data: z.array(userSchema) });
export const organisationsResponseSchema = z.object({ data: z.array(organisationSchema) });

export const organisationReviewSchema = z.object({ data: z.object({
  organisation: organisationSchema,
  certificates: z.array(z.object({ id: z.uuid(), name: z.string(), userId: z.uuid(), uploadedBy: z.string(),
    isVerified: z.boolean(), createdAt: z.iso.datetime({ offset: true }), verifiedAt: z.iso.datetime({ offset: true }).nullable() })),
}) });
export type OrganisationReview = z.infer<typeof organisationReviewSchema>["data"];

export type UserRecord = z.infer<typeof userSchema>;
export type OrganisationRecord = z.infer<typeof organisationSchema>;

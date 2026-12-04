import { APIS } from "@/constants/apis";
import { adminClient } from "@/lib/axios/admin-client";
import { healthResponseSchema, type HealthResponse } from "@/validations";

export async function getServerHealth(
  signal?: AbortSignal,
): Promise<HealthResponse> {
  const { data } = await adminClient.get<unknown>(APIS.admin.health, { signal });
  return healthResponseSchema.parse(data);
}

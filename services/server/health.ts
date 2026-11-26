import { APIS } from "@/constants/apis";
import { serverClient } from "@/lib/axios/clients";
import { healthResponseSchema, type HealthResponse } from "@/validations";

export async function getServerHealth(
  signal?: AbortSignal,
): Promise<HealthResponse> {
  const { data } = await serverClient.get<unknown>(APIS.server.health, { signal });
  return healthResponseSchema.parse(data);
}

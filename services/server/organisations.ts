import { adminClient } from "@/lib/axios/admin-client";
import { APIS } from "@/constants/apis";
import { organisationsResponseSchema } from "@/validations";

export async function getOrganisations(signal?: AbortSignal) {
  const { data } = await adminClient.get<unknown>(APIS.admin.organisations, { signal });
  return organisationsResponseSchema.parse(data).data;
}

import { APIS } from "@/constants/apis";
import { serverClient } from "@/lib/axios/clients";
import { organisationsResponseSchema } from "@/validations";

export async function getOrganisations(signal?: AbortSignal) {
  const { data } = await serverClient.get<unknown>(APIS.server.organisations, { signal });
  return organisationsResponseSchema.parse(data).data;
}

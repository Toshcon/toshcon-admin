import { APIS } from "@/constants/apis";
import { serverClient } from "@/lib/axios/clients";
import { usersResponseSchema } from "@/validations";
import { getOrganisations } from "@/services/server/organisations";

export async function getUsers(signal?: AbortSignal) {
  const { data } = await serverClient.get<unknown>(APIS.server.users, { signal });
  return usersResponseSchema.parse(data).data;
}

export async function getUserDirectory(signal?: AbortSignal) {
  const [users, organisations] = await Promise.all([
    getUsers(signal),
    getOrganisations(signal),
  ]);
  return { users, organisations };
}

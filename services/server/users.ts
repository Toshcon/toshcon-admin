import { adminClient } from "@/lib/axios/admin-client";
import { APIS } from "@/constants/apis";
import { usersResponseSchema } from "@/validations";
import { getOrganisations } from "@/services/server/organisations";

export async function getUsers(signal?: AbortSignal) {
  const { data } = await adminClient.get<unknown>(APIS.admin.users, { signal });
  return usersResponseSchema.parse(data).data;
}

export async function getUserDirectory(signal?: AbortSignal) {
  const [users, organisations] = await Promise.all([
    getUsers(signal),
    getOrganisations(signal),
  ]);
  return { users, organisations };
}

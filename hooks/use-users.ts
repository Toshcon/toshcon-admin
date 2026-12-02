"use client";

import { useServerData } from "@/hooks/use-server-data";
import { getUsers } from "@/services/server/users";

export function useUsers() {
  return useServerData(getUsers);
}

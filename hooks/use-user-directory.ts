"use client";

import { useServerData } from "@/hooks/use-server-data";
import { getUserDirectory } from "@/services/server/users";

export function useUserDirectory() {
  return useServerData(getUserDirectory);
}

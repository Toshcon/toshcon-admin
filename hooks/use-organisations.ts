"use client";

import { useServerData } from "@/hooks/use-server-data";
import { getOrganisations } from "@/services/server/organisations";

export function useOrganisations() {
  return useServerData(getOrganisations);
}

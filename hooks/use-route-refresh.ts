"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

export function useRouteRefresh() {
  const router = useRouter();
  const [refreshing, startTransition] = useTransition();
  const refresh = () => startTransition(() => router.refresh());
  return { refreshing, refresh };
}

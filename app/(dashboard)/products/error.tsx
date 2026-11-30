"use client";

import { PageError } from "@/components/records/loading";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <PageError kind="product" reset={reset} />;
}

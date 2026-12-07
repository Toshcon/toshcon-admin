"use client";

import { useCallback } from "react";
import { EditorSkeleton } from "@/components/records/loading";
import { FormError } from "@/components/shared/form-fields";
import { ProductEditor } from "@/components/products/product-editor";
import { useServerData } from "@/hooks/use-server-data";
import { fetchProduct, productErrorMessage } from "@/lib/products/api";

export function ProductEditContent({ id }: { id: string }) {
  const load = useCallback((signal?: AbortSignal) => fetchProduct(id, signal), [id]);
  const { state, refresh } = useServerData(load);
  if (state.status === "loading") return <EditorSkeleton kind="product" />;
  if (state.status === "error") return <FormError message={productErrorMessage(state.error)} onRetry={refresh} />;
  return <ProductEditor initial={state.data} />;
}

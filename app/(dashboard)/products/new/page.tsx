"use client";

import { ProductCreateForm } from "@/components/products/forms/product-create-form";
import { EditorSkeleton } from "@/components/records/loading";
import { FormError } from "@/components/shared/form-fields";
import { useServerData } from "@/hooks/use-server-data";
import { fetchProductOptions, productErrorMessage } from "@/lib/products/api";

export default function ProductNewPage() {
  const { state, refresh } = useServerData(fetchProductOptions);
  if (state.status === "loading") return <EditorSkeleton kind="product" create />;
  if (state.status === "error") return <FormError message={productErrorMessage(state.error)} onRetry={refresh} />;
  return <ProductCreateForm options={state.data} />;
}

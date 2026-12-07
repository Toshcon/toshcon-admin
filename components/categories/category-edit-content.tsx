"use client";

import { useCallback } from "react";
import { EditorSkeleton } from "@/components/records/loading";
import { FormError } from "@/components/shared/form-fields";
import { CategoryForm } from "@/components/categories/forms/category-form";
import { CategoryProductTypes } from "@/components/categories/product-types/category-product-types";
import { useServerData } from "@/hooks/use-server-data";
import { productErrorMessage } from "@/lib/products/api";
import { fetchProductCategory } from "@/lib/products/classifications";

export function CategoryEditContent({ id }: { id: string }) {
  const load = useCallback((signal?: AbortSignal) => fetchProductCategory(id, signal), [id]);
  const { state, refresh } = useServerData(load);
  if (state.status === "loading") return <EditorSkeleton kind="category" />;
  if (state.status === "error") return <FormError message={productErrorMessage(state.error)} onRetry={refresh} />;
  return <div className="space-y-8">
    <CategoryForm initial={state.data} />
    <CategoryProductTypes category={state.data} />
  </div>;
}

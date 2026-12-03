import { Suspense } from "react";
import { fetchProductCategory, fetchProductTypes } from "@/lib/products/classifications";
import { productErrorMessage } from "@/lib/products/api";
import { CategoryForm } from "@/components/categories/forms/category-form";
import { CategoryProductTypes } from "@/components/categories/product-types/category-product-types";
import { PageLoadError } from "@/components/shared/form-fields";
import { EditorSkeleton } from "@/components/records/loading";

export default function CategoriesEditPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<EditorSkeleton kind="category" />}><EditContent params={params} /></Suspense>;
}

async function EditContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [category, types] = await Promise.allSettled([fetchProductCategory(id), fetchProductTypes(undefined, id)]);
  if (category.status === "rejected") return <PageLoadError message={productErrorMessage(category.reason)} />;

  return (
    <div className="space-y-8">
      <CategoryForm key={id} initial={category.value} />
      <CategoryProductTypes key={id} category={category.value} initialTypes={types.status === "fulfilled" ? types.value : []} initialError={types.status === "rejected" ? productErrorMessage(types.reason) : ""} />
    </div>
  );
}

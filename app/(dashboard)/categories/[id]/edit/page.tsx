import { Suspense } from "react";
import { connection } from "next/server";
import { fetchProductCategory, fetchProductTypes } from "@/lib/products/classifications";
import { productErrorMessage } from "@/lib/products/api";
import { CategoryEditor } from "@/components/categories/forms/category-form";
import { EditorSkeleton } from "@/components/records/loading";

export default function CategoriesEditPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<EditorSkeleton kind="category" />}><EditContent params={params} /></Suspense>;
}

async function EditContent({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const [category, types] = await Promise.allSettled([fetchProductCategory(id), fetchProductTypes(undefined, id)]);
  return <CategoryEditor key={id} id={id}
    initialRecord={category.status === "fulfilled" ? category.value : null}
    initialError={category.status === "rejected" ? productErrorMessage(category.reason) : ""}
    initialTypes={types.status === "fulfilled" ? types.value : []}
    initialTypesError={types.status === "rejected" ? productErrorMessage(types.reason) : ""}
  />;
}

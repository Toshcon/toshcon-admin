import { Suspense } from "react";
import { connection } from "next/server";
import { fetchProductCategories, fetchProductTypes } from "@/lib/products/classifications";
import { productErrorMessage } from "@/lib/products/api";
import { ListSkeleton } from "@/components/records/loading";
import { CategoriesTable } from "@/components/categories/categories-table";

export default function CategoriesPage() {
  return <Suspense fallback={<ListSkeleton kind="categories" />}><CategoryList /></Suspense>;
}

async function CategoryList() {
  await connection();
  const [categories, types] = await Promise.allSettled([fetchProductCategories(), fetchProductTypes()]);
  const error = categories.status === "rejected" ? productErrorMessage(categories.reason)
    : types.status === "rejected" ? "Categories are available, but product-type counts couldn’t be loaded. Please try again." : "";
  return <CategoriesTable initialRows={categories.status === "fulfilled" ? categories.value : []} initialTypes={types.status === "fulfilled" ? types.value : []} initialError={error} initialTypesAvailable={types.status === "fulfilled"} />;
}

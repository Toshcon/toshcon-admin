import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { fetchProductType } from "@/lib/products/classifications";

export default function LegacyProductTypeEditPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense><RedirectToCategory params={params} /></Suspense>;
}

async function RedirectToCategory({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const type = await fetchProductType(id).catch(() => null);
  redirect(type ? `/categories/${type.productCategoryId}/edit#product-types` : "/categories");
  return null;
}

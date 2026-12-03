import { Suspense } from "react";
import { EditorSkeleton } from "@/components/records/loading";
import { ProductEditor } from "@/components/products/product-editor";
import { PageLoadError } from "@/components/shared/form-fields";
import { fetchProduct, fetchProductOptions, productErrorMessage } from "@/lib/products/api";
import type { ProductOptions } from "@/types/products";

export default function ProductEditPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<EditorSkeleton kind="product" />}><ProductEditContent params={params} /></Suspense>;
}

async function ProductEditContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, options] = await Promise.allSettled([fetchProduct(id), fetchProductOptions()]);
  if (product.status === "rejected") return <PageLoadError message={productErrorMessage(product.reason)} />;

  const draft = product.value;
  const fallbackOptions: ProductOptions = {
    categories: [{ id: draft.product.productCategoryId, name: draft.product.categoryName }],
    types: [{ id: draft.product.productTypeId, name: draft.product.productTypeName, productCategoryId: draft.product.productCategoryId }],
  };
  return <ProductEditor key={id} initial={draft} options={options.status === "fulfilled" ? options.value : fallbackOptions} loadError={options.status === "rejected" ? "Product details are available, but category choices couldn’t be loaded. Please try again." : ""} />;
}

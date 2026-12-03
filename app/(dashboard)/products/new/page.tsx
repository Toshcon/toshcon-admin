import { Suspense } from "react";
import { ProductCreateForm } from "@/components/products/forms/product-create-form";
import { EditorSkeleton } from "@/components/records/loading";
import { fetchProductOptions, productErrorMessage } from "@/lib/products/api";

export default function ProductNewPage() {
  return <Suspense fallback={<EditorSkeleton kind="product" create />}><CreateContent /></Suspense>;
}

async function CreateContent() {
  let options: Awaited<ReturnType<typeof fetchProductOptions>> | null = null;
  let error = "";
  try {
    options = await fetchProductOptions();
  } catch (cause) {
    error = productErrorMessage(cause);
  }
  return <ProductCreateForm options={options} loadError={error} />;
}

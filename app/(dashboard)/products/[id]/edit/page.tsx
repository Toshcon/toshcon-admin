import { Suspense } from "react";
import { EditorSkeleton } from "@/components/records/loading";
import { ProductEditContent } from "@/components/products/product-edit-content";

export default function ProductEditPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<EditorSkeleton kind="product" />}><EditContent params={params} /></Suspense>;
}

async function EditContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProductEditContent key={id} id={id} />;
}

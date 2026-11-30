import { Suspense } from "react";
import { EditorSkeleton } from "@/components/records/loading";
import { connection } from "next/server";
import { ProductLoader } from "@/components/products/product-editor";

export default function ProductEditPage({ params }: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<EditorSkeleton kind="product" />}>
      <ProductEditContent params={params} />
    </Suspense>
  );
}

async function ProductEditContent({ params }: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  return <ProductLoader key={id} id={id} />;
}

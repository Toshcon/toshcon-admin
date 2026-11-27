import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { notFound } from "next/navigation";
import { ProductEditor } from "@/components/products/product-editor";
import { mockProducts } from "@/lib/records/mock-data";

export function generateStaticParams() {
  return mockProducts.map((product) => ({ id: product.id }));
}

export default function ProductEditPage({ params }: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={
      <div role="status" className="space-y-4">
        <p className="text-sm text-muted-foreground">Loading product…</p>
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
    }>
      <ProductEditContent params={params} />
    </Suspense>
  );
}

async function ProductEditContent({ params }: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = mockProducts.find((item) => item.id === id);
  if (!product) notFound();

  return <ProductEditor key={id} product={product} />;
}

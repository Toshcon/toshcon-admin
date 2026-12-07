import { Suspense } from "react";
import { CategoryEditContent } from "@/components/categories/category-edit-content";
import { EditorSkeleton } from "@/components/records/loading";

export default function CategoriesEditPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<EditorSkeleton kind="category" />}><EditContent params={params} /></Suspense>;
}

async function EditContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CategoryEditContent key={id} id={id} />;
}

import Link from "next/link";
import { Suspense } from "react";
import { OrganisationTabs } from "@/components/organisations/organisation-tabs";
import { buttonVariants } from "@/components/ui/button";

export default function OrganisationDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  return <div className="min-w-0 space-y-6">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <h1 className="text-2xl font-semibold tracking-tight">Organisation details</h1>
      <Link href="/organisations" className={buttonVariants({ variant: "outline" })}>Back to organisations</Link>
    </div>
    <Suspense fallback={<p role="status" className="text-sm text-muted-foreground">Loading organisation…</p>}>
      <Details params={params} />
    </Suspense>
  </div>;
}

async function Details({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OrganisationTabs key={id} id={id} />;
}

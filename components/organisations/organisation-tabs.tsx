"use client";

import { Tabs } from "@base-ui/react/tabs";
import { OrganisationReviewPanel } from "@/components/organisations/organisation-review";
import { UsersTable } from "@/components/users/users-table";

export function OrganisationTabs({ id }: { id: string }) {
  const tabClassName = "border-b-2 border-transparent px-1 py-3 text-sm font-medium text-muted-foreground outline-none data-active:border-primary data-active:text-primary focus-visible:ring-2 focus-visible:ring-ring";

  return <Tabs.Root defaultValue="details" className="min-w-0 space-y-6">
    <Tabs.List aria-label="Organisation sections" className="flex gap-6 border-b">
      <Tabs.Tab value="details" className={tabClassName}>Details</Tabs.Tab>
      <Tabs.Tab value="users" className={tabClassName}>Users</Tabs.Tab>
    </Tabs.List>
    <Tabs.Panel value="details" keepMounted className="rounded-xl border bg-card p-4 outline-none focus-visible:ring-2 focus-visible:ring-ring md:p-6">
      <OrganisationReviewPanel id={id} showDetails />
    </Tabs.Panel>
    <Tabs.Panel value="users" className="min-w-0 outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <UsersTable organisationId={id} />
    </Tabs.Panel>
  </Tabs.Root>;
}

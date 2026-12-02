"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DirectoryState } from "@/components/users/directory-state";
import { useUserDirectory } from "@/hooks/use-user-directory";

export function UserOverview() {
  const { state, refresh } = useUserDirectory();
  const metrics = state.status === "success" ? [
    { label: "Total users", value: state.data.users.length, href: "/user" },
    { label: "Verified users", value: state.data.users.filter((user) => user.isAccountVerified).length, href: "/user" },
    { label: "Pending user verifications", value: state.data.users.filter((user) => !user.isAccountVerified).length, href: "/user/requests" },
    { label: "Organisations", value: state.data.organisations.length, href: "/organisations" },
  ] : [];

  return (
    <section className="space-y-4" aria-label="Users and organisations overview">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold">Users and organisations</h2>
        <Button variant="outline" disabled={state.status === "loading"} onClick={refresh}>Refresh users</Button>
      </div>
      {state.status === "success" ? <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {metrics.map((metric) => <Card key={metric.label} size="sm">
          <CardHeader><CardTitle className="text-sm font-normal text-muted-foreground"><Link href={metric.href} className="hover:underline">{metric.label}</Link></CardTitle></CardHeader>
          <CardContent className="text-2xl font-semibold tabular-nums">{metric.value.toLocaleString("en-IN")}</CardContent>
        </Card>)}
      </div> : <DirectoryState status={state.status} onRetry={refresh} />}
    </section>
  );
}

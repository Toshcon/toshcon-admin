"use client";

import { useState } from "react";
import { Button } from "@/components/ui";
import { adminClient } from "@/lib/axios/admin-client";
import { requestErrorMessage } from "@/lib/axios/error-message";
import type { UserRecord } from "@/validations";

export function UserApproval({ user }: { user: UserRecord }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function decide() {
    setBusy(true); setError("");
    try {
      await adminClient.patch(`/users/${user.id}/approval`, { approved: !user.isAccountVerified });
      window.dispatchEvent(new Event("directory-updated"));
    } catch (error) { setError(requestErrorMessage(error, "Unable to update approval. Please try again.")); }
    finally { setBusy(false); }
  }
  return <section className="space-y-3 border-t pt-4" aria-label="User approval">
    <h3 className="font-medium">User approval</h3>
    {!user.isActive && <p className="text-sm text-muted-foreground">Inactive accounts cannot be approved.</p>}
    {!user.isEmailVerified && <p className="text-sm text-muted-foreground">Email verification is required before approval.</p>}
    <Button type="button" disabled={busy || (!user.isAccountVerified && (!user.isActive || !user.isEmailVerified))} variant={user.isAccountVerified ? "outline" : "default"} onClick={decide}>{busy ? "Saving…" : user.isAccountVerified ? "Return user to pending" : "Approve user"}</Button>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </section>;
}

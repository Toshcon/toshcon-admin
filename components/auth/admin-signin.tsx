"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Input, Label } from "@/components/ui";
import type { AdminChallenge } from "@/validations/admin-auth.schema";

export function AdminSignin() {
  const router = useRouter();
  const [challenge, setChallenge] = useState<AdminChallenge>();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/admin/session", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, ...(challenge ? { challenge,
          ...(challenge.name === "NEW_PASSWORD_REQUIRED" ? { newPassword: form.get("newPassword") } : { code: form.get("code") }) } : { password: form.get("password") }) }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to sign in.");
      if (result.challenge) setChallenge(result.challenge);
      else { formElement.reset(); router.replace("/"); router.refresh(); }
    } catch (error) { setError(error instanceof Error ? error.message : "Unable to sign in. Please try again."); }
    finally { setBusy(false); }
  }

  return <form onSubmit={submit} className="space-y-4">
    <div className="space-y-1.5"><Label htmlFor="admin-email">Email</Label><Input id="admin-email" type="email" required autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} disabled={busy || Boolean(challenge)} /></div>
    {!challenge && <div className="space-y-1.5"><Label htmlFor="admin-password">Password</Label><Input id="admin-password" name="password" type="password" required maxLength={256} autoComplete="current-password" disabled={busy} /></div>}
    {challenge?.name === "NEW_PASSWORD_REQUIRED" && <div className="space-y-1.5"><Label htmlFor="admin-new-password">New password</Label><Input id="admin-new-password" name="newPassword" type="password" required minLength={8} maxLength={256} autoComplete="new-password" disabled={busy} /></div>}
    {challenge && challenge.name !== "NEW_PASSWORD_REQUIRED" && <div className="space-y-1.5"><Label htmlFor="admin-code">Verification code</Label><Input id="admin-code" name="code" required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" disabled={busy} /><p className="text-xs text-muted-foreground">Enter the code from your registered contact or authenticator app.</p></div>}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <Button type="submit" size="lg" className="w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in to admin"}</Button>
    {challenge && <Button type="button" variant="outline" disabled={busy} onClick={() => { setChallenge(undefined); setError(""); }}>Start again</Button>}
  </form>;
}

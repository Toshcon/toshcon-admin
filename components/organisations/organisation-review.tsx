"use client";

import { useEffect, useId, useState } from "react";
import { Button, Label, Textarea } from "@/components/ui";
import { adminClient } from "@/lib/axios/admin-client";
import { requestErrorMessage } from "@/lib/axios/error-message";
import { organisationReviewSchema, type OrganisationReview } from "@/validations/users.schema";
import { formatRecordDate } from "@/lib/records/format";
import { OrganisationFields } from "@/components/organisations/organisation-details";

export function OrganisationReviewPanel({ id, showDetails = false }: { id: string; showDetails?: boolean }) {
  const [review, setReview] = useState<OrganisationReview>();
  const [attempt, setAttempt] = useState(0);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const reasonId = useId();
  useEffect(() => {
    const controller = new AbortController();
    adminClient.get(`/organisations/${id}/review`, { signal: controller.signal }).then(({ data }) => {
      if (!controller.signal.aborted) setReview(organisationReviewSchema.parse(data).data);
    }).catch((error) => { if (!controller.signal.aborted) setError(requestErrorMessage(error, "Unable to load certificates.")); });
    return () => controller.abort();
  }, [id, attempt]);

  function notify(message: string, status?: string) {
    const suffix = status === "failed" ? " The email could not be sent. Open this review to retry it."
      : status === "not_configured" ? " Email was not sent because SES keys are not configured. Open this review to retry after configuration." : status === "sent" ? " Notification email sent." : "";
    window.dispatchEvent(new CustomEvent("organisation-decision", { detail: message + suffix }));
    window.dispatchEvent(new Event("directory-updated"));
    setNotice(message + suffix);
    setRejecting(false);
    setAttempt((value) => value + 1);
  }

  async function decide(decision: "approved" | "pending" | "rejected") {
    if (!review) return;
    if (decision === "rejected" && reason.trim().length < 5) { setError("Give a rejection reason of at least 5 characters."); return; }
    setBusy(true); setError("");
    try {
      const { data } = await adminClient.patch(`/organisations/${id}/${decision === "rejected" ? "rejection" : "approval"}`,
        { ...(decision === "rejected" ? { reason: reason.trim() } : { approved: decision === "approved" }), certificateIds: review.certificates.map((file) => file.id) });
      notify(data.message, data.notification?.status);
    } catch (error) { setError(requestErrorMessage(error, "Unable to update approval.")); }
    finally { setBusy(false); }
  }

  /* Temporarily disabled with the Retry notification email button.
  async function retryMail() {
    setBusy(true); setError("");
    try {
      const { data } = await adminClient.post(`/organisations/${id}/notification`, {});
      notify("Organisation decision saved.", data.notification?.status);
    } catch (error) { setError(requestErrorMessage(error, "Unable to retry the notification.")); }
    finally { setBusy(false); }
  }
  */

  return <div className="space-y-6">
    {notice && <p role="status" className="rounded-lg border p-3 text-sm">{notice}</p>}
    {showDetails && review && <OrganisationFields organisation={review.organisation} />}
    <section className="space-y-4 border-t pt-4" aria-label="Organisation approval">
    <h3 className="font-medium">GST certificates and organisation approval</h3>
    {!review && !error && <p role="status" className="text-sm text-muted-foreground">Loading certificates…</p>}
    {review && <>
      <p className="text-sm text-muted-foreground">Review the uploaded certificates before approving. Dealer organisations require a GST certificate. A new upload returns the organisation to pending.</p>
      <p className="text-sm">Current status: <strong className="capitalize">{review.organisation.approvalStatus}</strong></p>
      {review.organisation.rejectionReason && <p className="text-sm whitespace-pre-wrap">Rejection reason: {review.organisation.rejectionReason}</p>}
      {review.certificates.length ? <ul className="space-y-3">{review.certificates.map((file) => <li key={file.id} className="space-y-1 rounded-lg border p-3">
        <a href={`/api/admin/organisations/${id}/certificates/${file.id}/file`} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-primary underline">{file.name}</a>
        <p className="text-xs text-muted-foreground">Uploaded by {file.uploadedBy} · {formatRecordDate(file.createdAt)} · {file.isVerified ? "Approved" : "Pending review"}</p>
      </li>)}</ul> : <p className="text-sm text-muted-foreground">No GST certificates have been submitted.</p>}
      <div className="flex flex-wrap gap-2">
        {review.organisation.approvalStatus !== "approved" && <Button type="button" disabled={busy || !review.organisation.isActive} onClick={() => decide("approved")}>{busy ? "Saving…" : "Approve organisation"}</Button>}
        <Button type="button" variant="destructive" disabled={busy} onClick={() => setRejecting((value) => !value)}>Reject organisation</Button>
        {/* {review.organisation.approvalStatus !== "pending" && <Button type="button" variant="outline" disabled={busy} onClick={() => decide("pending")}>Return to pending</Button>} */}
      </div>
      {rejecting && <div className="space-y-3 rounded-lg border p-3"><Label htmlFor={reasonId}>Reason for rejection</Label><Textarea id={reasonId} value={reason} onChange={(event) => setReason(event.target.value)} disabled={busy} minLength={5} maxLength={2000} placeholder="Explain what the organisation needs to correct." /><p className="text-xs text-muted-foreground">The organisation will see this reason in its dashboard and rejection email.</p><Button type="button" variant="destructive" disabled={busy || reason.trim().length < 5} onClick={() => decide("rejected")}>Confirm rejection</Button></div>}
      {/* {review.organisation.approvalStatus !== "pending" && !review.organisation.notificationSentAt && <div className="space-y-2"><p className="text-xs text-muted-foreground">The decision notification has not been recorded as sent.</p><Button type="button" variant="outline" disabled={busy} onClick={retryMail}>Retry notification email</Button></div>} */}
    </>}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {/* <Button variant="outline" disabled={busy} onClick={() => { setError(""); setReview(undefined); setAttempt((value) => value + 1); }}>Reload review</Button> */}
  </section>
  </div>;
}

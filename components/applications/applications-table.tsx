"use client";

import { useRef, useState } from "react";
import { createColumnHelper } from "@tanstack/react-table";
import { Badge, Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui";
import { Loader } from "@/components/shared/loader";
import { RecordFields } from "@/components/records/record-details";
import { RecordsPageHeader, RecordsTable, type RecordSearchField } from "@/components/records/records-table";
import type { RecordTableFeatures } from "@/components/records/table-features";
import { useServerData } from "@/hooks/use-server-data";
import { applicationResumeUrl, fetchApplications, fetchJobs, saveApplicationStatus } from "@/lib/careers/api";
import { requestErrorMessage } from "@/lib/axios/error-message";
import { formatRecordDate } from "@/lib/records/format";
import type { ApplicationStatus, JobApplication } from "@/types/careers";

const statusLabels: Record<ApplicationStatus, string> = {
  new: "New",
  under_review: "Under review",
  shortlisted: "Shortlisted",
  rejected: "Rejected",
  hired: "Hired",
};

function ApplicationStatusBadge({ status }: { status: ApplicationStatus }) {
  const variant = status === "rejected" ? "destructive" : status === "hired" ? "default" : "outline";
  return <Badge variant={variant}>{statusLabels[status]}</Badge>;
}

function ApplicationDetails({ application, onSaved }: {
  application: JobApplication;
  onSaved: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [draftStatus, setDraftStatus] = useState(application.status);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);
  const titleRef = useRef<HTMLHeadingElement>(null);

  const save = async () => {
    if (submitting.current) return;
    submitting.current = true;
    setSaving(true);
    setError("");
    try {
      await saveApplicationStatus(application.id, draftStatus);
      onSaved();
      setOpen(false);
    } catch (error) {
      setError(requestErrorMessage(error, "Could not update the application status."));
    } finally {
      submitting.current = false;
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => {
      if (saving) return;
      if (nextOpen) {
        setDraftStatus(application.status);
        setError("");
      }
      setOpen(nextOpen);
    }}>
      <DialogTrigger render={<Button variant="outline" size="sm" aria-label={`View application from ${application.name}`} />}>View</DialogTrigger>
      <DialogContent showCloseButton={!saving} initialFocus={titleRef} className="max-h-[85dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle ref={titleRef} tabIndex={-1} className="outline-none">{application.name}</DialogTitle>
          <DialogDescription>{application.jobTitle} · {application.jobReference}</DialogDescription>
        </DialogHeader>
        <RecordFields fields={[
          { label: "Application ID", value: application.id },
          { label: "Application status", value: (
            <select aria-label="Application status" disabled={saving} className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50" value={draftStatus} onChange={(event) => setDraftStatus(event.target.value as ApplicationStatus)}>
              {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          ) },
          { label: "Job posting", value: `${application.jobTitle}${application.jobId ? "" : " (deleted)"}`, wide: true },
          { label: "Job ID", value: application.jobReference || "—" },
          { label: "Job slug", value: application.jobSlug || "—" },
          { label: "Email", value: application.email },
          { label: "Mobile", value: application.mobile },
          { label: "Current location", value: application.currentLocation },
          { label: "Applied on", value: formatRecordDate(application.createdAt) },
          { label: "Updated", value: formatRecordDate(application.updatedAt) },
          { label: "Resume", value: application.resumeKey ? (
            <a href={applicationResumeUrl(application.id)} target="_blank" rel="noopener noreferrer" className="font-medium underline underline-offset-4">Open resume</a>
          ) : "No resume available", wide: true },
        ]} />
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <DialogFooter>
          <Button variant="outline" disabled={saving} onClick={() => setOpen(false)}>Close</Button>
          {draftStatus !== application.status && <Button disabled={saving} onClick={() => void save()}>{saving && <Loader className="size-4" />}{saving ? "Saving…" : "Save status"}</Button>}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const column = createColumnHelper<RecordTableFeatures, JobApplication>();

async function loadApplications(signal?: AbortSignal) {
  const [applications, jobs] = await Promise.all([fetchApplications(signal), fetchJobs(signal)]);
  return { applications, jobs };
}

export function ApplicationsTable() {
  const { state, refresh } = useServerData(loadApplications);
  const applications = state.status === "success" ? state.data.applications : [];
  const jobs = state.status === "success" ? state.data.jobs : [];
  const loading = state.status === "loading";
  const error = state.status === "error" ? requestErrorMessage(state.error, "Could not load applications.") : "";

  const columns = column.columns([
    column.accessor("name", {
      header: "Applicant",
      cell: ({ row }) => (
        <div className="space-y-1">
          <p className="font-medium">{row.original.name}</p>
          <p className="text-xs text-muted-foreground">{row.original.email}</p>
        </div>
      ),
    }),
    column.accessor("jobTitle", {
      header: "Job posting",
      cell: ({ row }) => (
        <div className="space-y-1">
          <p className="font-medium">{row.original.jobTitle}</p>
          <p className="text-xs text-muted-foreground">{row.original.jobReference}{!row.original.jobId && " · Deleted job"}</p>
        </div>
      ),
    }),
    column.accessor("mobile", { header: "Mobile" }),
    column.accessor("currentLocation", { header: "Location" }),
    column.accessor("status", { header: "Status", cell: ({ getValue }) => <ApplicationStatusBadge status={getValue()} /> }),
    column.accessor("createdAt", { header: "Applied on", cell: ({ getValue }) => formatRecordDate(getValue()) }),
    column.display({ id: "actions", header: "Actions", cell: ({ row }) => <ApplicationDetails application={row.original} onSaved={refresh} /> }),
  ]);

  const searchFields: RecordSearchField<JobApplication>[] = [
    { id: "name", label: "Applicant", type: "text", matches: (application, value) => application.name.toLowerCase().includes(value.toLowerCase()) },
    { id: "jobReference", label: "Job ID", type: "text", matches: (application, value) => application.jobReference.toLowerCase().includes(value.toLowerCase()) },
    { id: "email", label: "Email", type: "text", matches: (application, value) => application.email.toLowerCase().includes(value.toLowerCase()) },
    { id: "mobile", label: "Mobile", type: "text", matches: (application, value) => application.mobile.includes(value) },
    { id: "job", label: "Job posting", type: "select", options: [
      ...jobs.map((job) => ({ value: job.id, label: `${job.title} (${job.jobId})` })),
      ...(applications.some((application) => !application.jobId) ? [{ value: "deleted", label: "Deleted job postings" }] : []),
    ], matches: (application, value) => value === "deleted" ? application.jobId === null : application.jobId === value },
    { id: "status", label: "Application status", type: "select", options: Object.entries(statusLabels).map(([value, label]) => ({ value, label })), matches: (application, value) => application.status === value },
    { id: "location", label: "Location", type: "text", matches: (application, value) => application.currentLocation.toLowerCase().includes(value.toLowerCase()) },
  ];

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <RecordsPageHeader title="Applications" description="See who applied for each job and follow their progress through hiring." sample={false} />
        <Button variant="outline" disabled={loading} onClick={refresh}>Refresh</Button>
      </div>
      <RecordsTable data={applications} columns={columns} entityName="applications" searchFields={searchFields} initialSorting={[{ id: "createdAt", desc: true }]} loading={loading} error={error} onRetry={refresh} />
    </div>
  );
}

"use client";

import { useState } from "react";
import { createColumnHelper } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { RecordDetails, RecordFields } from "@/components/records/record-details";
import { RecordsPageHeader, RecordsTable, type RecordSearchField } from "@/components/records/records-table";
import type { RecordTableFeatures } from "@/components/records/table-features";
import { JobDeleteDialog } from "@/components/job-postings/job-delete-dialog";
import { JobPostingDialog, employmentLabels } from "@/components/job-postings/job-posting-dialog";
import { useServerData } from "@/hooks/use-server-data";
import { fetchJobs } from "@/lib/careers/api";
import { requestErrorMessage } from "@/lib/axios/error-message";
import { descriptionContent } from "@/lib/products/description";
import { formatRecordDate } from "@/lib/records/format";
import type { JobPost } from "@/types/careers";

function JobDetails({ job }: { job: JobPost }) {
  return (
    <RecordDetails title={job.title} description={`Job ID: ${job.jobId}`} triggerLabel={`View ${job.title}`}>
      <RecordFields fields={[
        { label: "Job ID", value: job.jobId },
        { label: "Slug", value: job.slug },
        { label: "Department", value: job.department || "—" },
        { label: "Location", value: job.location },
        { label: "Employment type", value: employmentLabels[job.employmentType] ?? job.employmentType },
        { label: "Experience", value: job.experience || "—" },
        { label: "Status", value: job.isActive ? "Active" : "Draft" },
        { label: "Closing date", value: job.closesAt ? formatRecordDate(job.closesAt) : "—" },
        { label: "Description", value: typeof descriptionContent(job.description) === "string"
          ? <div className="product-description-content" dangerouslySetInnerHTML={{ __html: job.description }} />
          : <span className="whitespace-pre-wrap">{job.description}</span>, wide: true },
        { label: "Requirements", value: <span className="whitespace-pre-wrap">{job.requirements || "—"}</span>, wide: true },
        { label: "LinkedIn URL", value: job.linkedinUrl || "—" },
        { label: "Created", value: formatRecordDate(job.createdAt) },
        { label: "Updated", value: formatRecordDate(job.updatedAt) },
      ]} />
    </RecordDetails>
  );
}

const column = createColumnHelper<RecordTableFeatures, JobPost>();

export function JobPostingsTable() {
  const { state, refresh } = useServerData(fetchJobs);
  const jobs = state.status === "success" ? state.data : [];
  const loading = state.status === "loading";
  const error = state.status === "error" ? requestErrorMessage(state.error, "Could not load job postings.") : "";
  const [deleting, setDeleting] = useState<JobPost | null>(null);
  const [editing, setEditing] = useState<JobPost | "new" | null>(null);

  const departments = [...new Set(jobs.flatMap((job) => job.department ? [job.department] : []))].sort();
  const columns = column.columns([
    column.accessor("title", {
      header: "Job posting",
      cell: ({ row }) => (
        <div className="space-y-1">
          <p className="font-medium">{row.original.title}</p>
          <p className="text-xs text-muted-foreground">{row.original.jobId}</p>
        </div>
      ),
    }),
    column.accessor("department", { header: "Department", cell: ({ getValue }) => getValue() || "—" }),
    column.accessor("location", { header: "Location" }),
    column.accessor("employmentType", { header: "Type", cell: ({ getValue }) => employmentLabels[getValue()] ?? getValue() }),
    column.accessor("experience", { header: "Experience", cell: ({ getValue }) => getValue() || "—" }),
    column.accessor("isActive", {
      header: "Status",
      cell: ({ getValue }) => <Badge variant={getValue() ? "default" : "outline"}>{getValue() ? "Active" : "Draft"}</Badge>,
    }),
    column.accessor("createdAt", { header: "Posted", cell: ({ getValue }) => formatRecordDate(getValue()) }),
    column.display({
      id: "actions", header: "Actions",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <JobDetails job={row.original} />
          <Button size="sm" variant="outline" onClick={() => setEditing(row.original)} aria-label={`Edit ${row.original.title}`}>Edit</Button>
          <Button size="sm" variant="outline" className="text-destructive hover:text-destructive" onClick={() => setDeleting(row.original)} aria-label={`Delete ${row.original.title}`}>Delete</Button>
        </div>
      ),
    }),
  ]);

  const searchFields: RecordSearchField<JobPost>[] = [
    { id: "jobId", label: "Job ID", type: "text", matches: (job, value) => job.jobId.toLowerCase().includes(value.toLowerCase()) },
    { id: "slug", label: "Slug", type: "text", matches: (job, value) => job.slug.toLowerCase().includes(value.toLowerCase()) },
    { id: "title", label: "Job title", type: "text", matches: (job, value) => job.title.toLowerCase().includes(value.toLowerCase()) },
    { id: "department", label: "Department", type: "select", options: departments.map((value) => ({ value, label: value })), matches: (job, value) => job.department === value },
    { id: "location", label: "Location", type: "text", matches: (job, value) => job.location.toLowerCase().includes(value.toLowerCase()) },
    { id: "type", label: "Employment type", type: "select", options: Object.entries(employmentLabels).map(([value, label]) => ({ value, label })), matches: (job, value) => job.employmentType === value },
    { id: "experience", label: "Experience", type: "text", matches: (job, value) => (job.experience ?? "").toLowerCase().includes(value.toLowerCase()) },
    { id: "status", label: "Status", type: "select", options: [{ value: "active", label: "Active" }, { value: "draft", label: "Draft" }], matches: (job, value) => job.isActive === (value === "active") },
  ];

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <RecordsPageHeader title="Job Posting" description="Manage open roles, review job details, and keep every posting up to date." sample={false} />
        <div className="flex gap-2">
          <Button variant="outline" disabled={loading} onClick={refresh}>Refresh</Button>
          <Button disabled={loading || !!error} onClick={() => setEditing("new")}><Plus className="size-4" />New Job Post</Button>
        </div>
      </div>
      <RecordsTable data={jobs} columns={columns} entityName="job postings" searchFields={searchFields} loading={loading} error={error} onRetry={refresh} />
      {deleting && <JobDeleteDialog
        job={deleting}
        onDeleted={() => { setDeleting(null); refresh(); }}
        onClose={() => setDeleting(null)}
      />}
      {editing && <JobPostingDialog
        key={editing === "new" ? "new" : editing.id}
        job={editing === "new" ? undefined : editing}
        departments={departments}
        onSaved={() => { setEditing(null); refresh(); }}
        onClose={() => setEditing(null)}
      />}
    </div>
  );
}

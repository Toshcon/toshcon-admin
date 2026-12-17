"use client";

import { useState, type FormEvent } from "react";
import { createColumnHelper } from "@tanstack/react-table";
import { Badge, Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, Input, Label, Textarea } from "@/components/ui";
import { RecordDetails, RecordFields } from "@/components/records/record-details";
import { RecordsPageHeader, RecordsTable, type RecordSearchField } from "@/components/records/records-table";
import type { RecordTableFeatures } from "@/components/records/table-features";
import { formatRecordDate } from "@/lib/records/format";
import { Plus } from "lucide-react";

type EmploymentType = "full_time" | "part_time" | "contract" | "internship";
type JobDraft = {
  title: string;
  slug: string;
  department: string;
  location: string;
  employmentType: EmploymentType;
  experience: string;
  description: string;
  requirements: string;
  applicationEmail: string;
  applicationLink: string;
  closesAt: string;
  isActive: boolean;
};
type JobPost = JobDraft & { id: string; createdAt: string; updatedAt: string };

const typeLabels: Record<EmploymentType, string> = {
  full_time: "Full time",
  part_time: "Part time",
  contract: "Contract",
  internship: "Internship",
};

const sampleJobs: JobPost[] = [
  ["Senior Mechanical Engineer", "Engineering", "Mumbai", "full_time", "5–8 years", true],
  ["Sales Executive", "Sales", "Delhi", "full_time", "2–4 years", true],
  ["Product Designer", "Design", "Bengaluru", "full_time", "3–5 years", true],
  ["Quality Assurance Engineer", "Engineering", "Pune", "full_time", "2–5 years", true],
  ["Business Development Manager", "Sales", "Hyderabad", "full_time", "5+ years", true],
  ["Digital Marketing Specialist", "Marketing", "Remote", "contract", "2–4 years", true],
  ["Operations Coordinator", "Operations", "Mumbai", "full_time", "1–3 years", true],
  ["Customer Support Associate", "Support", "Remote", "part_time", "1+ years", true],
  ["Frontend Developer", "Engineering", "Bengaluru", "full_time", "3–6 years", false],
  ["Finance Executive", "Finance", "Pune", "full_time", "2–4 years", true],
  ["HR Intern", "Human Resources", "Delhi", "internship", "Fresher", true],
  ["Procurement Specialist", "Operations", "Ahmedabad", "contract", "3–5 years", false],
].map(([title, department, location, employmentType, experience, isActive], index) => {
  const name = title as string;
  const createdAt = new Date(Date.UTC(2026, 10, 30 - index)).toISOString();
  return {
    id: `sample-job-${index + 1}`,
    title: name,
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    department: department as string,
    location: location as string,
    employmentType: employmentType as EmploymentType,
    experience: experience as string,
    description: `We are looking for a ${name} to join our ${department} team.`,
    requirements: `${experience} of relevant experience. Strong communication and collaboration skills.`,
    applicationEmail: "careers@toshcon.com",
    applicationLink: "",
    closesAt: "",
    isActive: isActive as boolean,
    createdAt,
    updatedAt: createdAt,
  };
});

const blankDraft: JobDraft = {
  title: "", slug: "", department: "", location: "", employmentType: "full_time",
  experience: "", description: "", requirements: "", applicationEmail: "",
  applicationLink: "", closesAt: "", isActive: true,
};

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function JobForm({ initial, jobs, currentId, onSave, onCancel }: {
  initial: JobDraft;
  jobs: JobPost[];
  currentId?: string;
  onSave: (draft: JobDraft) => void;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState("");
  const departments = [...new Set([...jobs.map((job) => job.department), draft.department].filter(Boolean))].sort();
  const set = <K extends keyof JobDraft>(key: K, value: JobDraft[K]) => setDraft((current) => ({ ...current, [key]: value }));
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (jobs.some((job) => job.id !== currentId && job.slug === draft.slug.trim())) {
      setError("This Job ID is already in use.");
      return;
    }
    setError("");
    onSave({ ...draft, title: draft.title.trim(), slug: draft.slug.trim(), location: draft.location.trim(), department: draft.department.trim() });
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2"><Label htmlFor="job-title">Job title *</Label><Input id="job-title" required maxLength={250} value={draft.title} onChange={(event) => { const title = event.target.value; setDraft((current) => ({ ...current, title, slug: !current.slug || current.slug === slugify(current.title) ? slugify(title) : current.slug })); }} /></div>
        <div className="space-y-2"><Label htmlFor="job-id">Job ID *</Label><Input id="job-id" required pattern="[a-z0-9]+(-[a-z0-9]+)*" title="Use lowercase letters, numbers and hyphens" value={draft.slug} onChange={(event) => set("slug", event.target.value)} /></div>
        <div className="space-y-2"><Label htmlFor="job-department">Department</Label><select id="job-department" className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm" value={draft.department} onChange={(event) => set("department", event.target.value)}><option value="">Select department</option>{departments.map((department) => <option key={department} value={department}>{department}</option>)}</select></div>
        <div className="space-y-2"><Label htmlFor="job-location">Location *</Label><Input id="job-location" required maxLength={250} value={draft.location} onChange={(event) => set("location", event.target.value)} /></div>
        <div className="space-y-2"><Label htmlFor="job-type">Employment type</Label><select id="job-type" className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm" value={draft.employmentType} onChange={(event) => set("employmentType", event.target.value as EmploymentType)}>{Object.entries(typeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div>
        <div className="space-y-2"><Label htmlFor="job-experience">Experience</Label><Input id="job-experience" maxLength={250} value={draft.experience} onChange={(event) => set("experience", event.target.value)} /></div>
        <div className="space-y-2"><Label htmlFor="job-closes">Closing date</Label><Input id="job-closes" type="date" value={draft.closesAt} onChange={(event) => set("closesAt", event.target.value)} /></div>
        <div className="space-y-2 sm:col-span-2"><Label htmlFor="job-description">Description *</Label><Textarea id="job-description" required maxLength={50000} rows={4} value={draft.description} onChange={(event) => set("description", event.target.value)} /></div>
        <div className="space-y-2 sm:col-span-2"><Label htmlFor="job-requirements">Requirements</Label><Textarea id="job-requirements" maxLength={50000} rows={3} value={draft.requirements} onChange={(event) => set("requirements", event.target.value)} /></div>
        <div className="space-y-2"><Label htmlFor="job-email">Application email</Label><Input id="job-email" type="email" value={draft.applicationEmail} onChange={(event) => set("applicationEmail", event.target.value)} /></div>
        <div className="space-y-2"><Label htmlFor="job-link">Application link</Label><Input id="job-link" type="url" value={draft.applicationLink} onChange={(event) => set("applicationLink", event.target.value)} /></div>
        <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" checked={draft.isActive} onChange={(event) => set("isActive", event.target.checked)} />Active posting</label>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <DialogFooter><Button type="button" variant="outline" onClick={onCancel}>Cancel</Button><Button type="submit">{currentId ? "Save changes" : "Create job post"}</Button></DialogFooter>
    </form>
  );
}

function JobDetails({ job }: { job: JobPost }) {
  return <RecordDetails title={job.title} description={`Job ID: ${job.slug}`} triggerLabel={`View ${job.title}`}>
    <RecordFields fields={[
      { label: "Department", value: job.department },
      { label: "Location", value: job.location },
      { label: "Employment type", value: typeLabels[job.employmentType] },
      { label: "Experience", value: job.experience },
      { label: "Status", value: job.isActive ? "Active" : "Draft" },
      { label: "Closing date", value: job.closesAt || "—" },
      { label: "Description", value: job.description, wide: true },
      { label: "Requirements", value: job.requirements, wide: true },
      { label: "Application email", value: job.applicationEmail || "—" },
      { label: "Application link", value: job.applicationLink || "—" },
      { label: "Created", value: formatRecordDate(job.createdAt) },
      { label: "Updated", value: formatRecordDate(job.updatedAt) },
    ]} />
  </RecordDetails>;
}

const column = createColumnHelper<RecordTableFeatures, JobPost>();

export function JobPostingsTable() {
  const [jobs, setJobs] = useState<JobPost[]>(sampleJobs);
  const [editing, setEditing] = useState<JobPost | "new" | null>(null);

  const save = (draft: JobDraft) => {
    const now = new Date().toISOString();
    const next = editing && editing !== "new"
      ? jobs.map((job) => job.id === editing.id ? { ...job, ...draft, updatedAt: now } : job)
      : [{ ...draft, id: crypto.randomUUID(), createdAt: now, updatedAt: now }, ...jobs];
    setJobs(next);
    setEditing(null);
  };

  const columns = column.columns([
    column.accessor("title", { header: "Job posting", cell: ({ row }) => <div className="space-y-1"><p className="font-medium">{row.original.title}</p><p className="text-xs text-muted-foreground">{row.original.slug}</p></div> }),
    column.accessor("department", { header: "Department", cell: ({ getValue }) => getValue() || "—" }),
    column.accessor("location", { header: "Location" }),
    column.accessor("employmentType", { header: "Type", cell: ({ getValue }) => typeLabels[getValue()] }),
    column.accessor("experience", { header: "Experience", cell: ({ getValue }) => getValue() || "—" }),
    column.accessor("isActive", { header: "Status", cell: ({ getValue }) => <Badge variant={getValue() ? "default" : "outline"}>{getValue() ? "Active" : "Draft"}</Badge> }),
    column.accessor("createdAt", { header: "Posted", cell: ({ getValue }) => formatRecordDate(getValue()) }),
    column.display({ id: "actions", header: "Actions", cell: ({ row }) => <div className="flex items-center gap-2"><JobDetails job={row.original} /><Button size="sm" variant="outline" onClick={() => setEditing(row.original)} aria-label={`Edit ${row.original.title}`}>Edit</Button></div> }),
  ]);

  const searchFields: RecordSearchField<JobPost>[] = [
    { id: "jobId", label: "Job ID", type: "text", matches: (job, value) => job.slug.toLowerCase().includes(value.toLowerCase()) },
    { id: "title", label: "Job title", type: "text", matches: (job, value) => job.title.toLowerCase().includes(value.toLowerCase()) },
    { id: "department", label: "Department", type: "select", options: [...new Set(jobs.map((job) => job.department).filter(Boolean))].sort().map((value) => ({ value, label: value })), matches: (job, value) => job.department === value },
    { id: "location", label: "Location", type: "text", matches: (job, value) => job.location.toLowerCase().includes(value.toLowerCase()) },
    { id: "type", label: "Employment type", type: "select", options: Object.entries(typeLabels).map(([value, label]) => ({ value, label })), matches: (job, value) => job.employmentType === value },
    { id: "experience", label: "Experience", type: "text", matches: (job, value) => job.experience.toLowerCase().includes(value.toLowerCase()) },
    { id: "status", label: "Status", type: "select", options: [{ value: "active", label: "Active" }, { value: "draft", label: "Draft" }], matches: (job, value) => job.isActive === (value === "active") },
  ];

  return <div className="min-w-0 space-y-6">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <RecordsPageHeader title="Job Posting" description="Manage open roles, review job details, and keep every posting up to date." sample={false} />
      <Button onClick={() => setEditing("new")}><Plus className="size-4" />New Job Post</Button>
    </div>
    <RecordsTable data={jobs} columns={columns} entityName="job postings" searchFields={searchFields} />
    <Dialog open={editing !== null} onOpenChange={(open) => { if (!open) setEditing(null); }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader><DialogTitle>{editing === "new" ? "New Job Post" : "Edit Job Post"}</DialogTitle><DialogDescription>Enter the job posting details below.</DialogDescription></DialogHeader>
        {editing && <JobForm key={editing === "new" ? "new" : editing.id} initial={editing === "new" ? blankDraft : editing} jobs={jobs} currentId={editing === "new" ? undefined : editing.id} onSave={save} onCancel={() => setEditing(null)} />}
      </DialogContent>
    </Dialog>
  </div>;
}

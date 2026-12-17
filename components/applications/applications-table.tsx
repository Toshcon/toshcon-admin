"use client";

import { createColumnHelper } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui";
import { RecordFields } from "@/components/records/record-details";
import { RecordsPageHeader, RecordsTable, type RecordSearchField } from "@/components/records/records-table";
import type { RecordTableFeatures } from "@/components/records/table-features";
import { formatRecordDate } from "@/lib/records/format";
import { useMemo, useRef, useState, useSyncExternalStore } from "react";

type ApplicationStatus = "applied" | "under_review" | "shortlisted" | "interview_scheduled" | "interviewed" | "offered" | "hired" | "rejected";

type Application = {
  id: string;
  applicant: string;
  email: string;
  phone: string;
  location: string;
  experience: string;
  jobTitle: string;
  status: ApplicationStatus;
  appliedAt: string;
  note: string;
};

const statusLabels: Record<ApplicationStatus, string> = {
  applied: "Applied",
  under_review: "Under review",
  shortlisted: "Shortlisted",
  interview_scheduled: "Interview scheduled",
  interviewed: "Interviewed",
  offered: "Offered",
  hired: "Hired",
  rejected: "Rejected",
};

const statusStorageKey = "toshcon-admin-application-statuses";
const statusUpdateEvent = "toshcon-application-status-updated";

function subscribeToStatuses(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(statusUpdateEvent, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(statusUpdateEvent, callback);
  };
}

function getStoredStatuses() {
  try { return localStorage.getItem(statusStorageKey) ?? ""; } catch { return ""; }
}

function getServerStatuses() { return ""; }

function parseStoredStatuses(raw: string): Record<string, ApplicationStatus> {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return Object.fromEntries(Object.entries(parsed).filter(([id, status]) =>
      applications.some((application) => application.id === id) && typeof status === "string" && status in statusLabels,
    )) as Record<string, ApplicationStatus>;
  } catch { return {}; }
}

const applications: Application[] = [
  { id: "APP-1001", applicant: "Aarav Mehta", email: "aarav.mehta@example.com", phone: "+91 90000 01001", location: "Mumbai", experience: "6 years", jobTitle: "Senior Mechanical Engineer", status: "interviewed", appliedAt: "2026-12-12T09:30:00Z", note: "Mechanical design and manufacturing experience." },
  { id: "APP-1002", applicant: "Priya Sharma", email: "priya.sharma@example.com", phone: "+91 90000 01002", location: "Delhi", experience: "3 years", jobTitle: "Sales Executive", status: "shortlisted", appliedAt: "2026-12-11T11:45:00Z", note: "Experience with B2B client accounts." },
  { id: "APP-1003", applicant: "Kabir Sethi", email: "kabir.sethi@example.com", phone: "+91 90000 01003", location: "Bengaluru", experience: "4 years", jobTitle: "Product Designer", status: "interview_scheduled", appliedAt: "2026-12-10T08:20:00Z", note: "Product design and prototyping background." },
  { id: "APP-1004", applicant: "Neha Rao", email: "neha.rao@example.com", phone: "+91 90000 01004", location: "Pune", experience: "3 years", jobTitle: "Quality Assurance Engineer", status: "applied", appliedAt: "2026-12-09T13:15:00Z", note: "Quality testing and process documentation experience." },
  { id: "APP-1005", applicant: "Rohan Patel", email: "rohan.patel@example.com", phone: "+91 90000 01005", location: "Hyderabad", experience: "7 years", jobTitle: "Business Development Manager", status: "offered", appliedAt: "2026-12-08T10:05:00Z", note: "Business development and partner management experience." },
  { id: "APP-1006", applicant: "Ananya Iyer", email: "ananya.iyer@example.com", phone: "+91 90000 01006", location: "Chennai", experience: "3 years", jobTitle: "Digital Marketing Specialist", status: "under_review", appliedAt: "2026-12-07T16:40:00Z", note: "Digital campaigns and content planning experience." },
  { id: "APP-1007", applicant: "Vikram Singh", email: "vikram.singh@example.com", phone: "+91 90000 01007", location: "Mumbai", experience: "2 years", jobTitle: "Operations Coordinator", status: "applied", appliedAt: "2026-12-06T12:00:00Z", note: "Operations scheduling and vendor coordination experience." },
  { id: "APP-1008", applicant: "Sara Khan", email: "sara.khan@example.com", phone: "+91 90000 01008", location: "Jaipur", experience: "2 years", jobTitle: "Customer Support Associate", status: "hired", appliedAt: "2026-12-05T09:10:00Z", note: "Customer support and ticket handling experience." },
  { id: "APP-1009", applicant: "Aditya Nair", email: "aditya.nair@example.com", phone: "+91 90000 01009", location: "Bengaluru", experience: "5 years", jobTitle: "Frontend Developer", status: "rejected", appliedAt: "2026-12-04T14:25:00Z", note: "Frontend development and design system experience." },
  { id: "APP-1010", applicant: "Meera Joshi", email: "meera.joshi@example.com", phone: "+91 90000 01010", location: "Pune", experience: "3 years", jobTitle: "Finance Executive", status: "interviewed", appliedAt: "2026-12-03T10:30:00Z", note: "Accounting and monthly reporting experience." },
  { id: "APP-1011", applicant: "Ishita Verma", email: "ishita.verma@example.com", phone: "+91 90000 01011", location: "Delhi", experience: "Fresher", jobTitle: "HR Intern", status: "shortlisted", appliedAt: "2026-12-02T15:20:00Z", note: "Interested in recruitment and employee engagement." },
  { id: "APP-1012", applicant: "Dev Shah", email: "dev.shah@example.com", phone: "+91 90000 01012", location: "Ahmedabad", experience: "4 years", jobTitle: "Procurement Specialist", status: "under_review", appliedAt: "2026-12-01T11:05:00Z", note: "Procurement and supplier negotiation experience." },
  { id: "APP-1013", applicant: "Tanya Kapoor", email: "tanya.kapoor@example.com", phone: "+91 90000 01013", location: "Mumbai", experience: "5 years", jobTitle: "Senior Mechanical Engineer", status: "applied", appliedAt: "2026-11-30T09:50:00Z", note: "Industrial equipment design experience." },
  { id: "APP-1014", applicant: "Nikhil Bansal", email: "nikhil.bansal@example.com", phone: "+91 90000 01014", location: "Delhi", experience: "2 years", jobTitle: "Sales Executive", status: "interview_scheduled", appliedAt: "2026-11-29T13:35:00Z", note: "Field sales and customer relationship experience." },
];

function ApplicationStatusBadge({ status }: { status: ApplicationStatus }) {
  const variant = status === "rejected" ? "destructive" : status === "offered" || status === "hired" ? "default" : "outline";
  return <Badge variant={variant}>{statusLabels[status]}</Badge>;
}

function ApplicationDetails({ application, onSaveStatus }: { application: Application; onSaveStatus: (id: string, status: ApplicationStatus) => void }) {
  const [open, setOpen] = useState(false);
  const [draftStatus, setDraftStatus] = useState(application.status);
  const titleRef = useRef<HTMLHeadingElement>(null);

  return <Dialog open={open} onOpenChange={(nextOpen) => {
    if (nextOpen) setDraftStatus(application.status);
    setOpen(nextOpen);
  }}>
    <DialogTrigger render={<Button variant="outline" size="sm" aria-label={`View application from ${application.applicant}`} />}>View</DialogTrigger>
    <DialogContent initialFocus={titleRef} className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
      <DialogHeader>
        <DialogTitle ref={titleRef} tabIndex={-1} className="outline-none">{application.applicant}</DialogTitle>
        <DialogDescription>{application.id} · {application.jobTitle}</DialogDescription>
      </DialogHeader>
      <RecordFields fields={[
        { label: "Application ID", value: application.id },
        { label: "Application status", value: <select aria-label="Application status" className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm" value={draftStatus} onChange={(event) => setDraftStatus(event.target.value as ApplicationStatus)}>
          {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select> },
        { label: "Job posting", value: application.jobTitle, wide: true },
        { label: "Email", value: application.email },
        { label: "Phone", value: application.phone },
        { label: "Location", value: application.location },
        { label: "Experience", value: application.experience },
        { label: "Applied on", value: formatRecordDate(application.appliedAt) },
        { label: "Applicant note", value: application.note, wide: true },
      ]} />
      <DialogFooter>
        <Button variant="outline" onClick={() => setOpen(false)}>Close</Button>
        {draftStatus !== application.status && <Button onClick={() => { onSaveStatus(application.id, draftStatus); setOpen(false); }}>Save status</Button>}
      </DialogFooter>
    </DialogContent>
  </Dialog>;
}

const column = createColumnHelper<RecordTableFeatures, Application>();

export function ApplicationsTable() {
  const stored = useSyncExternalStore(subscribeToStatuses, getStoredStatuses, getServerStatuses);
  const persistedStatuses = useMemo(() => parseStoredStatuses(stored), [stored]);
  const [sessionStatuses, setSessionStatuses] = useState<Record<string, ApplicationStatus>>({});
  const rows = applications.map((application) => ({ ...application, status: sessionStatuses[application.id] ?? persistedStatuses[application.id] ?? application.status }));

  const saveStatus = (id: string, status: ApplicationStatus) => {
    try {
      localStorage.setItem(statusStorageKey, JSON.stringify({ ...persistedStatuses, [id]: status }));
      window.dispatchEvent(new Event(statusUpdateEvent));
    } catch {
      setSessionStatuses((current) => ({ ...current, [id]: status }));
    }
  };

  const columns = column.columns([
    column.accessor("applicant", { header: "Applicant", cell: ({ row }) => <div className="space-y-1"><p className="font-medium">{row.original.applicant}</p><p className="text-xs text-muted-foreground">{row.original.email}</p></div> }),
    column.accessor("jobTitle", { header: "Job posting", cell: ({ getValue }) => <span className="font-medium">{getValue()}</span> }),
    column.accessor("location", { header: "Location" }),
    column.accessor("experience", { header: "Experience" }),
    column.accessor("status", { header: "Status", cell: ({ getValue }) => <ApplicationStatusBadge status={getValue()} /> }),
    column.accessor("appliedAt", { header: "Applied on", cell: ({ getValue }) => formatRecordDate(getValue()) }),
    column.display({ id: "actions", header: "Actions", cell: ({ row }) => <ApplicationDetails application={row.original} onSaveStatus={saveStatus} /> }),
  ]);

  const searchFields: RecordSearchField<Application>[] = [
    { id: "applicant", label: "Applicant", type: "text", matches: (application, value) => application.applicant.toLowerCase().includes(value.toLowerCase()) },
    { id: "job", label: "Job posting", type: "select", options: [...new Set(applications.map((application) => application.jobTitle))].sort().map((value) => ({ value, label: value })), matches: (application, value) => application.jobTitle === value },
    { id: "status", label: "Application status", type: "select", options: Object.entries(statusLabels).map(([value, label]) => ({ value, label })), matches: (application, value) => application.status === value },
    { id: "location", label: "Location", type: "text", matches: (application, value) => application.location.toLowerCase().includes(value.toLowerCase()) },
    { id: "experience", label: "Experience", type: "text", matches: (application, value) => application.experience.toLowerCase().includes(value.toLowerCase()) },
  ];

  return <div className="min-w-0 space-y-6">
    <RecordsPageHeader title="Applications" description="See who applied for each job and follow their progress through hiring." sample={false} />
    <RecordsTable data={rows} columns={columns} entityName="applications" searchFields={searchFields} initialSorting={[{ id: "appliedAt", desc: true }]} />
  </div>;
}

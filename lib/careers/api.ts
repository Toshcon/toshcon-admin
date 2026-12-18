import { APIS } from "@/constants/apis";
import { adminClient } from "@/lib/axios/admin-client";
import type { ApplicationStatus, JobApplication, JobDraft, JobPost } from "@/types/careers";

export async function fetchJobs(signal?: AbortSignal) {
  const { data } = await adminClient.get<JobPost[]>(APIS.admin.careers.list, { signal });
  return data;
}

export async function saveJob(draft: JobDraft, id?: string) {
  const input = {
    ...draft,
    department: draft.department.trim() || null,
    experience: draft.experience.trim() || null,
    requirements: draft.requirements.trim() || null,
    linkedinUrl: draft.linkedinUrl.trim() || null,
    closesAt: draft.closesAt ? new Date(`${draft.closesAt}T23:59:59.999Z`).toISOString() : null,
  };
  const { data } = id
    ? await adminClient.put<JobPost>(APIS.admin.careers.detail(id), input)
    : await adminClient.post<JobPost>(APIS.admin.careers.list, input);
  return data;
}

export async function fetchApplications(signal?: AbortSignal) {
  const { data } = await adminClient.get<JobApplication[]>(APIS.admin.applications.list, { signal });
  return data;
}

export async function deleteJob(id: string) {
  await adminClient.delete(APIS.admin.careers.detail(id));
}

export async function saveApplicationStatus(id: string, status: ApplicationStatus) {
  const { data } = await adminClient.patch<Omit<JobApplication, "jobTitle" | "jobSlug" | "jobReference">>(
    APIS.admin.applications.status(id), { status },
  );
  return data;
}

export function applicationResumeUrl(id: string) {
  return `/api/admin${APIS.admin.applications.file(id)}`;
}

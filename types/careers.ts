export type EmploymentType = "full_time" | "part_time" | "contract" | "internship";

export type JobDraft = {
  jobId: string;
  title: string;
  slug: string;
  department: string;
  location: string;
  employmentType: EmploymentType;
  experience: string;
  description: string;
  requirements: string;
  linkedinUrl: string;
  closesAt: string;
  isActive: boolean;
};

export type JobPost = Omit<JobDraft, "department" | "experience" | "requirements" | "linkedinUrl" | "closesAt"> & {
  id: string;
  department: string | null;
  experience: string | null;
  requirements: string | null;
  linkedinUrl: string | null;
  closesAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ApplicationStatus = "new" | "under_review" | "shortlisted" | "rejected" | "hired";

export type JobApplication = {
  id: string;
  jobId: string | null;
  name: string;
  mobile: string;
  email: string;
  currentLocation: string;
  resumeKey: string;
  status: ApplicationStatus;
  createdAt: string;
  updatedAt: string;
  jobTitle: string;
  jobSlug: string;
  jobReference: string;
};

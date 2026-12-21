export interface EventShowcase {
  id: string;
  title: string;
  slug: string;
  eventDate: string;
  bannerImage: string | null;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface EventDraft {
  title: string;
  slug: string;
  eventDate: string;
  bannerImage: string | null;
  content: string;
}

export interface EventShowcase {
  id: string;
  title: string;
  slug: string;
  eventDate: string;
  bannerImage: string | null;
  content: string;
  metaTitle: string | null;
  metaDescription: string | null;
  keywords: string | null;
  metaTags: string | null;
  metaSchema: unknown;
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

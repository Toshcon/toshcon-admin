import { APIS } from "@/constants/apis";
import { adminClient } from "@/lib/axios/admin-client";
import type { EventDraft, EventShowcase } from "@/types/events";

export async function fetchEvents(signal?: AbortSignal) {
  const { data } = await adminClient.get<EventShowcase[]>(APIS.admin.events.list, { signal });
  return data;
}

export async function saveEvent(draft: EventDraft, id?: string) {
  const input = {
    title: draft.title.trim(),
    slug: draft.slug.trim(),
    eventDate: new Date(`${draft.eventDate}T00:00:00.000Z`).toISOString(),
    bannerImage: draft.bannerImage || null,
    content: draft.content,
  };
  const { data } = id
    ? await adminClient.put<EventShowcase>(APIS.admin.events.detail(id), input)
    : await adminClient.post<EventShowcase>(APIS.admin.events.list, input);
  return data;
}

export async function deleteEvent(id: string) {
  await adminClient.delete(APIS.admin.events.detail(id));
}

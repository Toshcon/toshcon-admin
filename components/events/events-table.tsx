"use client";

import { useState } from "react";
import { createColumnHelper } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui";
import { RecordDetails, RecordFields } from "@/components/records/record-details";
import { RecordsPageHeader, RecordsTable, type RecordSearchField } from "@/components/records/records-table";
import type { RecordTableFeatures } from "@/components/records/table-features";
import { EventDeleteDialog } from "@/components/events/event-delete-dialog";
import { EventDialog } from "@/components/events/event-dialog";
import { useServerData } from "@/hooks/use-server-data";
import { requestErrorMessage } from "@/lib/axios/error-message";
import { fetchEvents } from "@/lib/events/api";
import { descriptionContent } from "@/lib/products/description";
import { formatRecordDate } from "@/lib/records/format";
import { productFileUrl } from "@/lib/uploads";
import type { EventShowcase } from "@/types/events";

function EventDetails({ event }: { event: EventShowcase }) {
  return (
    <RecordDetails title={event.title} description={`Slug: ${event.slug}`} triggerLabel={`View ${event.title}`}>
      <RecordFields fields={[
        { label: "Title", value: event.title },
        { label: "Slug", value: event.slug },
        { label: "Event date", value: formatRecordDate(event.eventDate) },
        {
          label: "Banner image",
          value: event.bannerImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={productFileUrl(event.bannerImage)}
              alt={`${event.title} banner`}
              className="max-h-40 w-auto rounded-md border object-cover"
            />
          ) : "—",
          wide: true,
        },
        {
          label: "Content",
          value: typeof descriptionContent(event.content) === "string"
            ? <div className="product-description-content" dangerouslySetInnerHTML={{ __html: event.content }} />
            : <span className="whitespace-pre-wrap">{event.content}</span>,
          wide: true,
        },
        { label: "Created", value: formatRecordDate(event.createdAt) },
        { label: "Updated", value: formatRecordDate(event.updatedAt) },
      ]} />
    </RecordDetails>
  );
}

const column = createColumnHelper<RecordTableFeatures, EventShowcase>();

export function EventsTable() {
  const { state, refresh } = useServerData(fetchEvents);
  const events = state.status === "success" ? state.data : [];
  const loading = state.status === "loading";
  const error = state.status === "error" ? requestErrorMessage(state.error, "Could not load events.") : "";
  const [deleting, setDeleting] = useState<EventShowcase | null>(null);
  const [editing, setEditing] = useState<EventShowcase | "new" | null>(null);

  const columns = column.columns([
    column.accessor("title", {
      header: "Event",
      cell: ({ row }) => (
        <div className="space-y-1">
          <p className="font-medium">{row.original.title}</p>
          <p className="text-xs text-muted-foreground">{row.original.slug}</p>
        </div>
      ),
    }),
    column.accessor("eventDate", {
      header: "Event date",
      cell: ({ getValue }) => formatRecordDate(getValue()),
    }),
    column.accessor("bannerImage", {
      header: "Banner",
      cell: ({ getValue }) => (getValue() ? "Uploaded" : "—"),
    }),
    column.accessor("createdAt", {
      header: "Created",
      cell: ({ getValue }) => formatRecordDate(getValue()),
    }),
    column.accessor("updatedAt", {
      header: "Updated",
      cell: ({ getValue }) => formatRecordDate(getValue()),
    }),
    column.display({
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <EventDetails event={row.original} />
          <Button size="sm" variant="outline" onClick={() => setEditing(row.original)} aria-label={`Edit ${row.original.title}`}>Edit</Button>
          <Button size="sm" variant="outline" className="text-destructive hover:text-destructive" onClick={() => setDeleting(row.original)} aria-label={`Delete ${row.original.title}`}>Delete</Button>
        </div>
      ),
    }),
  ]);

  const searchFields: RecordSearchField<EventShowcase>[] = [
    { id: "title", label: "Title", type: "text", matches: (event, value) => event.title.toLowerCase().includes(value.toLowerCase()) },
    { id: "slug", label: "Slug", type: "text", matches: (event, value) => event.slug.toLowerCase().includes(value.toLowerCase()) },
    { id: "eventDate", label: "Date", type: "text", matches: (event, value) => event.eventDate.slice(0, 10).includes(value) },
  ];

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <RecordsPageHeader
          title="Event Showcase"
          description="Create, edit, and manage showcased events, banners, and rich event content."
          sample={false}
        />
        <div className="flex gap-2">
          <Button variant="outline" onClick={refresh} disabled={loading}>Refresh</Button>
          <Button disabled={loading || !!error} onClick={() => setEditing("new")}><Plus />Add event</Button>
        </div>
      </div>
      <RecordsTable
        data={events}
        columns={columns}
        entityName="events"
        searchFields={searchFields}
        loading={loading}
        error={error}
        onRetry={refresh}
      />
      {editing && (
        <EventDialog
          key={editing === "new" ? "new" : editing.id}
          event={editing === "new" ? undefined : editing}
          onSaved={() => { setEditing(null); refresh(); }}
          onClose={() => setEditing(null)}
        />
      )}
      {deleting && (
        <EventDeleteDialog
          event={deleting}
          onDeleted={() => { setDeleting(null); refresh(); }}
          onClose={() => setDeleting(null)}
        />
      )}
    </div>
  );
}

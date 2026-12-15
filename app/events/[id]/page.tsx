import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import EventDetails from "@/components/event-details";
import { getEvent } from "@/lib/backend";
import { formatEventDate, imageUrl } from "@/lib/events";
import { absoluteSiteUrl, SITE_NAME } from "@/lib/site";

type EventPageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: EventPageProps): Promise<Metadata> {
  const { id } = await params;
  const event = await getEvent(id);
  if (!event) notFound();

  const canonical = absoluteSiteUrl(`/events/${event.id}`);
  const image = absoluteSiteUrl(imageUrl(event.poster_url));
  const title = `${event.name} – ${formatEventDate(event.event_start)}`;
  const place = event.location?.trim();
  const description = `${event.name}: a RawR Market eseménye ${formatEventDate(event.event_start)} időponttól${place ? `, helyszín: ${place}` : ""}. Eseményinformációk és részletek.`;
  return {
    title,
    description,
    ...(canonical ? { alternates: { canonical } } : {}),
    openGraph: {
      type: "website", locale: "hu_HU", siteName: SITE_NAME, title, description,
      ...(canonical ? { url: canonical } : {}),
      ...(image ? { images: [{ url: image, alt: `${event.name} plakátja` }] } : {}),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary", title, description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

export default function EventPage({ params }: EventPageProps) {
  return (
    <Suspense fallback={<div className="container page-section"><p className="notice" role="status">Esemény betöltése…</p></div>}>
      <EventDetails params={params} />
    </Suspense>
  );
}

import EventCard from "@/components/event-card";
import type { Event } from "@/lib/events";
import { getEvents } from "@/lib/backend";
import { io } from "next/cache";
import { getLocale, getTranslations } from "next-intl/server";
import type { AppLocale } from "@/i18n/routing";

export default async function EventCards() {
  await io();
  const locale = (await getLocale()) as AppLocale;
  const events: Event[] = await getEvents(locale);
  const t = await getTranslations("Events");

  if (events.length === 0) {
    return <p className="notice">{t("empty")}</p>;
  }

  return (
    <div className="event-grid">
      {events.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </div>
  );
}

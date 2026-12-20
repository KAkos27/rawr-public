import EventCard from "@/components/event-card";
import type { Event } from "@/lib/events";
import { getEvents } from "@/lib/backend";
import { io } from "next/cache";
import { getLocale, getTranslations } from "next-intl/server";
import type { AppLocale } from "@/i18n/routing";
import PosterFilters from "@/components/poster-filters";
import { filterEvents, readEventFilters, type EventSearchParams } from "@/lib/event-filters";

export default async function EventCards({ searchParams }: { searchParams: Promise<EventSearchParams> }) {
  await io();
  const locale = (await getLocale()) as AppLocale;
  const events: Event[] = await getEvents(locale);
  const t = await getTranslations("Events");
  const filterText = await getTranslations("PosterFilters");
  const filters = readEventFilters(await searchParams);
  const filtered = filterEvents(events, filters, new Date());

  return (
    <>
      <PosterFilters locale={locale} filters={filters} count={filtered.length} total={events.length} />
      <section id="poster-results" aria-label={filterText("results")}>
        {filtered.length === 0 ? (
          <p className="notice poster-filter__empty">{events.length === 0 ? t("empty") : filterText("noResults")}</p>
        ) : (
          <div className="event-grid">
            {filtered.map((event, index) => <EventCard key={event.id} event={event} index={index} />)}
          </div>
        )}
      </section>
    </>
  );
}

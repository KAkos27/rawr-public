import { eventDate, type Event } from "@/lib/events";

export type EventSearchParams = Record<string, string | string[] | undefined>;
export type EventFilters = {
  query: string;
  period: "all" | "upcoming" | "past";
  sort: "newest" | "oldest";
};

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

export function readEventFilters(params: EventSearchParams): EventFilters {
  const period = first(params.period);
  return {
    query: first(params.q).trim().slice(0, 120),
    period: period === "upcoming" || period === "past" ? period : "all",
    sort: first(params.sort) === "oldest" ? "oldest" : "newest",
  };
}

function searchable(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

export function filterEvents(events: Event[], filters: EventFilters, now: Date): Event[] {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Budapest", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(now);
  const terms = searchable(filters.query).split(/\s+/).filter(Boolean);
  return events.filter(event => {
    // Keep an ongoing event current until its actual end. Date-only events
    // stay current throughout that calendar date in Budapest.
    const past = /^\d{4}-\d{2}-\d{2}$/.test(event.event_end)
      ? event.event_end < today
      : eventDate(event.event_end).getTime() <= now.getTime();
    if (filters.period === "past" && !past) return false;
    if (filters.period === "upcoming" && past) return false;
    const text = searchable(`${event.name} ${event.location ?? ""}`);
    return terms.every(term => text.includes(term));
  }).sort((a, b) => {
    const difference = eventDate(a.event_start).getTime() - eventDate(b.event_start).getTime();
    return (filters.sort === "oldest" ? difference : -difference) || a.id - b.id;
  });
}

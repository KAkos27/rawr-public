export type Competitor = {
  id: number;
  name: string;
  images: string[];
};

export type Event = {
  id: number;
  name: string;
  content_language: "hu" | "en" | "mixed";
  name_language: "hu" | "en";
  description_language: "hu" | "en";
  available_languages: ("hu" | "en")[];
  location?: string;
  event_start: string;
  event_end: string;
  description: string | null;
  is_voting_open?: boolean;
  poster_url: string;
  promo_images: string[];
  event_images: string[];
  competitors: Competitor[];
};

// Odoo returns UTC datetimes without a timezone suffix.
export function eventDate(value: string): Date {
  const iso = value.replace(" ", "T");
  return new Date(/[zZ]$|[+-]\d{2}:?\d{2}$/.test(iso) ? iso : `${iso}Z`);
}

export function formatEventDate(value: string, locale = "hu"): string {
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "hu-HU", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Budapest",
  }).format(eventDate(value));
}

/** Date-only values are calendar dates, not midnight UTC instants. */
export function formatUpcomingDate(value: string, locale = "hu"): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return formatEventDate(value, locale);
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "hu-HU", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

/** The API supplies published events; select by start, not API order. */
export function nextUpcomingEvent(events: Event[], now: Date): Event | undefined {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Budapest", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(now);
  return events.filter(event => {
    const start = event.event_start;
    return /^\d{4}-\d{2}-\d{2}$/.test(start) ? start >= today : eventDate(start).getTime() >= now.getTime();
  }).sort((a, b) => eventDate(a.event_start).getTime() - eventDate(b.event_start).getTime() || a.id - b.id)[0];
}

export function imageUrl(path: string): string {
  const match = /^\/web\/image\/(rawr\.event|rawr\.event\.promo\.image|rawr\.event\.image|event\.competitor\.image)\/([1-9]\d*)\/(poster|image)$/.exec(path);
  if (!match || !Number.isSafeInteger(Number(match[2]))) {
    throw new Error("Érvénytelen eseménykép-útvonal.");
  }
  const kinds: Record<string, string> = {
    "rawr.event/poster": "poster",
    "rawr.event.promo.image/image": "promo",
    "rawr.event.image/image": "gallery",
    "event.competitor.image/image": "competitor",
  };
  const kind = kinds[`${match[1]}/${match[3]}`];
  if (!kind) throw new Error("Érvénytelen eseménykép-típus.");
  return `/media/${kind}/${match[2]}`;
}

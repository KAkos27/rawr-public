export type Competitor = {
  id: number;
  name: string;
  images: string[];
};

export type Event = {
  id: number;
  name: string;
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

export function formatEventDate(value: string): string {
  return new Intl.DateTimeFormat("hu-HU", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Budapest",
  }).format(eventDate(value));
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

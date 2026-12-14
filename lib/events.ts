export type Competitor = {
  id: number;
  name: string;
  images: string[];
};

export type Event = {
  id: number;
  name: string;
  event_start: string;
  event_end: string;
  description: string | null;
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
  return new URL(path, process.env.BACKEND_URL).toString();
}

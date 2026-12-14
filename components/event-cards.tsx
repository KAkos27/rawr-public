import EventCard from "@/components/event-card";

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

export default async function EventCards() {
  const response = await fetch(`${process.env.BACKEND_URL}/api/events`);
  const events: Event[] = await response.json();

  return (
    <div>
      {events.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </div>
  );
}

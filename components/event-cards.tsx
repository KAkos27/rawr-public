import EventCard from "@/components/event-card";
import type { Event } from "@/lib/events";

export default async function EventCards() {
  const response = await fetch(`${process.env.BACKEND_URL}/api/events`);
  if (!response.ok) {
    throw new Error("Az eseményeket nem sikerült betölteni.");
  }
  const events: Event[] = await response.json();

  if (events.length === 0) {
    return <p className="notice">Jelenleg nincs megjeleníthető esemény.</p>;
  }

  return (
    <div className="event-grid">
      {events.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </div>
  );
}

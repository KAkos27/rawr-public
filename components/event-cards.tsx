import EventCard from "@/components/event-card";
import type { Event } from "@/lib/events";
import { getEvents } from "@/lib/backend";
import { io } from "next/cache";

export default async function EventCards() {
  await io();
  const events: Event[] = await getEvents();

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

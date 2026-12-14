import Image from "next/image";
import type { Event } from "./event-cards";
import Link from "next/link";

export default function EventCard({ event }: { event: Event }) {
  return (
    <div>
      <div>{event.name}</div>
      <div>{event.event_start} – {event.event_end}</div>
      <Image
        loading="eager"
        width={200}
        height={200}
        src={`${process.env.BACKEND_URL}${event.poster_url}`}
        alt={event.name}
      />
      <Link href={`/events/${event.id}`}>Esemény megtekintése</Link>
    </div>
  );
}

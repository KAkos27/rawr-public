import Image from "next/image";
import Link from "next/link";
import { eventDate, formatEventDate, imageUrl, type Event } from "@/lib/events";

export default function EventCard({ event }: { event: Event }) {
  return (
    <article className="event-card">
      <Link className="event-card__image" href={`/events/${event.id}`} tabIndex={-1} aria-hidden="true">
        <Image src={imageUrl(event.poster_url)} alt="" fill unoptimized sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" />
      </Link>
      <div className="event-card__body">
        <p className="event-card__date"><time dateTime={eventDate(event.event_start).toISOString()}>{formatEventDate(event.event_start)}</time></p>
        <h2><Link href={`/events/${event.id}`}>{event.name}</Link></h2>
        {event.location && <p className="event-card__end">Helyszín: {event.location}</p>}
        <p className="event-card__end">Esemény vége: {formatEventDate(event.event_end)}</p>
        <Link className="text-link" href={`/events/${event.id}`}>
          Részletek <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </article>
  );
}

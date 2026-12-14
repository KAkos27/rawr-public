import { Event } from "./event-cards";

export default async function EventDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const response = await fetch(`${process.env.BACKEND_URL}/api/events/${id}`);
  const event: Event = await response.json();

  return (
    <div>
      <ul>
        <li>{event.name}</li>
        <li>Kezdés: {event.event_start}</li>
        <li>Vége: {event.event_end}</li>
      </ul>
      {event.description && (
        <div dangerouslySetInnerHTML={{ __html: event.description }} />
      )}
      <ol>
        {event.competitors.map((competitor) => (
          <li key={competitor.id}>{competitor.name}</li>
        ))}
      </ol>
    </div>
  );
}

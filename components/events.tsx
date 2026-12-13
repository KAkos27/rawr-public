import Event from "@/components/event";

export type Event = {
  id: number;
  name: string;
  date: string;
  poster_url: string;
  promo_images: string[];
  event_images: string[];
};

export default async function Events() {
  const response = await fetch(`${process.env.BACKEND_URL}/api/events`);
  const events: Event[] = await response.json();

  return (
    <div>
      {events.map((event) => (
        <Event key={event.id} event={event} />
      ))}
    </div>
  );
}

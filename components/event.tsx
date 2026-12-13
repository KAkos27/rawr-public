import Image from "next/image";
import type { Event } from "./events";

export default function Event({ event }: { event: Event }) {
  return (
    <div>
      <div>{event.name}</div>
      <div>{event.date}</div>
      <Image
        loading="eager"
        width={200}
        height={200}
        src={`${process.env.BACKEND_URL}${event.poster_url}`}
        alt={event.name}
      />
    </div>
  );
}

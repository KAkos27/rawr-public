import EventCards from "@/components/event-cards";
import { Suspense } from "react";

export default function EventsPage() {
  return (
    <div>
      <Suspense fallback={<p>Esemenyek betoltese...</p>}>
        <EventCards />
      </Suspense>
    </div>
  );
}

import EventCards from "@/components/event-cards";
import { Suspense } from "react";

export default function EventsPage() {
  return (
    <div className="container page-section">
      <div className="page-heading">
        <p className="eyebrow"><span /> RAW R / EVENTS</p>
        <h1>Események<span>.</span></h1>
        <p>Minden RawR Market esemény egy helyen.</p>
      </div>
      <Suspense fallback={<p className="notice" role="status">Események betöltése…</p>}>
        <EventCards />
      </Suspense>
    </div>
  );
}

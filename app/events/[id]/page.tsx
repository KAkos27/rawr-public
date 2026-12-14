import { Suspense } from "react";
import EventDetails from "@/components/event-details";

export default function EventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<div className="container page-section"><p className="notice" role="status">Esemény betöltése…</p></div>}>
      <EventDetails params={params} />
    </Suspense>
  );
}

import { Suspense } from "react";
import EventDetails from "@/components/event-details";

export default async function EventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={"Betoltes..."}>
      <EventDetails params={params} />
    </Suspense>
  );
}

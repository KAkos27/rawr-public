import { io } from "next/cache";
import VotingBanner from "@/components/voting-banner";
import { getOpenVotingEventId } from "@/lib/voting-banner";

export default async function VotingBannerServer() {
  await io();
  let eventId: number | null = null;
  try {
    eventId = await getOpenVotingEventId();
  } catch {
    // The rest of the site must still work when Odoo is unavailable.
  }
  return <VotingBanner initialEventId={eventId} />;
}

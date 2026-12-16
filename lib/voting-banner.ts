import { getEvents } from "@/lib/backend";

/** Fail closed if an older backend still returns several open votes. */
export async function getOpenVotingEventId(): Promise<number | null> {
  const open = (await getEvents("hu")).filter(event => event.is_voting_open === true);
  return open.length === 1 ? open[0].id : null;
}

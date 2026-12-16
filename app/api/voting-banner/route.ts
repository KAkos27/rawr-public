import { io } from "next/cache";
import { getOpenVotingEventId } from "@/lib/voting-banner";

const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };

export async function GET() {
  await io();
  try {
    return Response.json({ eventId: await getOpenVotingEventId() }, { headers });
  } catch {
    return Response.json({ eventId: null }, { status: 503, headers });
  }
}

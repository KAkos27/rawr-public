import Link from "next/link";
import type { Metadata } from "next";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import VoteExperience from "@/components/vote-experience";
import { getEvent, isEventId } from "@/lib/backend";
import { imageUrl } from "@/lib/events";

export const metadata: Metadata = {
  title: "Szavazás",
  robots: { index: false, follow: false },
};

type VotePageProps = { params: Promise<{ id: string; competitorId: string }> };

async function VotePageContent({ params }: VotePageProps) {
  const { id, competitorId } = await params;
  if (!isEventId(id) || !isEventId(competitorId)) notFound();
  await io();
  const event = await getEvent(id);
  const competitor = event?.competitors.find((item) => item.id === Number(competitorId));
  if (!event || !competitor) notFound();

  return (
    <div className="container page-section vote-page">
      <Link className="back-link" href={`/events/${event.id}#competitors`}>
        <span aria-hidden="true">←</span> Vissza a versenyzőkhöz
      </Link>
      <VoteExperience
        eventId={event.id}
        eventName={event.name}
        competitorId={competitor.id}
        competitorName={competitor.name}
        competitorImage={competitor.images[0] ? imageUrl(competitor.images[0]) : null}
        isVotingOpen={Boolean(event.is_voting_open)}
      />
    </div>
  );
}

export default function VotePage(props: VotePageProps) {
  return (
    <Suspense fallback={<div className="container page-section"><p className="notice" role="status">Szavazás betöltése…</p></div>}>
      <VotePageContent {...props} />
    </Suspense>
  );
}

import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { useTranslations } from "next-intl";
import type { Metadata } from "next";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import VoteExperience from "@/components/vote-experience";
import { getEvent, isEventId } from "@/lib/backend";
import { imageUrl } from "@/lib/events";

export async function generateMetadata({
  params,
}: VotePageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Vote" });
  return { title: t("title"), robots: { index: false, follow: false } };
}

type VotePageProps = {
  params: Promise<{ locale: "hu" | "en"; id: string; competitorId: string }>;
};

async function VotePageContent({ params }: VotePageProps) {
  const { id, competitorId, locale } = await params;
  const t = await getTranslations({ locale, namespace: "Vote" });
  const fallback = await getTranslations({ locale, namespace: "Fallback" });
  if (!isEventId(id) || !isEventId(competitorId)) notFound();
  await io();
  const event = await getEvent(id, locale);
  const competitor = event?.competitors.find(
    (item) => item.id === Number(competitorId),
  );
  if (!event || !competitor) notFound();

  return (
    <div className="container page-section vote-page">
      <Link
        className="back-link"
        href={{
          pathname: "/events/[id]",
          params: { id: String(event.id) },
          hash: "competitors",
        }}
      >
        <span aria-hidden="true">←</span> {t("backCompetitors")}
      </Link>
      {event.content_language !== locale && (
        <p className="notice">{fallback("notice")}</p>
      )}
      <VoteExperience
        eventId={event.id}
        eventName={event.name}
        eventNameLanguage={event.name_language}
        competitorId={competitor.id}
        competitorName={competitor.name}
        competitorImage={
          competitor.images[0] ? imageUrl(competitor.images[0]) : null
        }
        isVotingOpen={Boolean(event.is_voting_open)}
      />
    </div>
  );
}

export default function VotePage(props: VotePageProps) {
  const t = useTranslations("Vote");
  return (
    <Suspense
      fallback={
        <div className="container page-section">
          <p className="notice" role="status">
            {t("loading")}
          </p>
        </div>
      }
    >
      <VotePageContent {...props} />
    </Suspense>
  );
}

"use client";

import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import VoteForm from "@/components/vote-form";

export default function VoteExperience({
  eventId,
  eventName,
  eventNameLanguage,
  competitorId,
  competitorName,
  competitorImage,
  isVotingOpen,
}: {
  eventId: number;
  eventName: string;
  eventNameLanguage: "hu" | "en";
  competitorId: number;
  competitorName: string;
  competitorImage: string | null;
  isVotingOpen: boolean;
}) {
  const [submitted, setSubmitted] = useState(false);
  const t = useTranslations("Vote");
  const eventHref = {
    pathname: "/events/[id]" as const,
    params: { id: String(eventId) },
    hash: "competitors",
  };

  return (
    <div className="vote-layout">
      <div className="vote-intro">
        <p className="eyebrow">
          <span /> {t("contest")}
        </p>
        <h1>
          {t(submitted ? "yourVote" : "voteFor")}
          <span>.</span>
        </h1>
        <p>{t(submitted ? "thanksIntro" : "intro")}</p>
        <div className="vote-selection">
          <div className="vote-selection__image">
            {competitorImage ? (
              <Image
                src={competitorImage}
                alt=""
                fill
                unoptimized
                sizes="80px"
              />
            ) : (
              <span aria-hidden="true">R</span>
            )}
          </div>
          <div className="vote-selection__details">
            <span>{t(submitted ? "yourSubmitted" : "yourSelection")}</span>
            <strong>{competitorName}</strong>
            <span lang={eventNameLanguage}>{eventName}</span>
            {!submitted && isVotingOpen && (
              <Link href={eventHref}>{t("change")}</Link>
            )}
          </div>
        </div>
      </div>
      {isVotingOpen ? (
        <VoteForm
          eventId={eventId}
          competitorId={competitorId}
          competitorName={competitorName}
          onSuccess={() => setSubmitted(true)}
        />
      ) : (
        <div className="vote-panel">
          <p className="eyebrow">{t("closed")}</p>
          <h2>{t("cannotVote")}</h2>
          <p>{t("closedHelp")}</p>
          <Link className="text-link" href={eventHref}>
            {t("back")} <span aria-hidden="true">→</span>
          </Link>
        </div>
      )}
    </div>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import VoteForm from "@/components/vote-form";

export default function VoteExperience({
  eventId, eventName, competitorId, competitorName, competitorImage, isVotingOpen,
}: {
  eventId: number;
  eventName: string;
  competitorId: number;
  competitorName: string;
  competitorImage: string | null;
  isVotingOpen: boolean;
}) {
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="vote-layout">
      <div className="vote-intro">
        <p className="eyebrow"><span /> OUTFIT VERSENY</p>
        <h1>{submitted ? "Szavazatod" : "Szavazz rá"}<span>.</span></h1>
        <p>{submitted
          ? "Köszönjük, hogy részt vettél az outfit verseny szavazásán."
          : "Erősítsd meg az e-mail-címed, és add le a szavazatodat az esemény egyik versenyzőjére."}</p>
        <div className="vote-selection">
          <div className="vote-selection__image">
            {competitorImage ? (
              <Image src={competitorImage} alt="" fill unoptimized sizes="80px" />
            ) : <span aria-hidden="true">R</span>}
          </div>
          <div className="vote-selection__details">
            <span>{submitted ? "A szavazatod" : "A választásod"}</span>
            <strong>{competitorName}</strong>
            <span>{eventName}</span>
            {!submitted && isVotingOpen && <Link href={`/events/${eventId}#competitors`}>Választás módosítása</Link>}
          </div>
        </div>
      </div>
      {isVotingOpen ? (
        <VoteForm eventId={eventId} competitorId={competitorId} competitorName={competitorName} onSuccess={() => setSubmitted(true)} />
      ) : (
        <div className="vote-panel">
          <p className="eyebrow">A szavazás zárva</p>
          <h2>Most nem lehet szavazni.</h2>
          <p>Az esemény oldalán megnézheted a versenyzőket és a további részleteket.</p>
          <Link className="text-link" href={`/events/${eventId}#competitors`}>Vissza az eseményhez <span aria-hidden="true">→</span></Link>
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Image from "next/image";

export default function VotingBanner({
  initialEventId,
}: {
  initialEventId: number | null;
}) {
  const [eventId, setEventId] = useState(initialEventId);
  const t = useTranslations("VoteBanner");

  useEffect(() => {
    let active = true;
    let controller: AbortController | undefined;
    async function refresh() {
      if (document.visibilityState !== "visible") return;
      controller?.abort();
      controller = new AbortController();
      try {
        const response = await fetch("/api/voting-banner", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Voting status unavailable");
        const result: unknown = await response.json();
        if (!active) return;
        const id =
          result && typeof result === "object" && "eventId" in result
            ? result.eventId
            : null;
        setEventId(
          typeof id === "number" && Number.isSafeInteger(id) && id > 0
            ? id
            : null,
        );
      } catch (error) {
        if (
          active &&
          !(error instanceof DOMException && error.name === "AbortError")
        )
          setEventId(null);
      }
    }
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
      controller?.abort();
    };
  }, []);

  if (!eventId) return null;
  return (
    <aside className="voting-banner" aria-label={t("label")}>
      <div className="container voting-banner__inner">
        <span className="voting-banner__icon"><Image src="/redesign/ribbon-star.png" alt="" width={24} height={24} unoptimized /></span>
        <div className="voting-banner__copy"><span className="voting-banner__badge">{t("label")}</span><p>{t("message")}</p></div>
        <Link
          href={{
            pathname: "/events/[id]",
            params: { id: String(eventId) },
            hash: "competitors",
          }}
        >
          {t("action")} <span aria-hidden="true">&#x2197;&#xFE0E;</span>
        </Link>
      </div>
    </aside>
  );
}

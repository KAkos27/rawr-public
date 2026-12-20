import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import EventCards from "@/components/event-cards";
import type { AppLocale } from "@/i18n/routing";
import { contentPageMetadata } from "@/lib/page-metadata";
import type { EventSearchParams } from "@/lib/event-filters";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: AppLocale }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Events" });
  return contentPageMetadata(t("title"), t("description"), locale, {
    hu: "/hu/esemenyek",
    en: "/en/events",
  });
}
export default async function EventsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: AppLocale }>;
  searchParams: Promise<EventSearchParams>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Events" });
  const wall = await getTranslations({ locale, namespace: "PosterWall" });
  return (
    <div className="poster-wall">
      <div className="poster-wall__inner">
      <header className="poster-wall__heading">
        <p className="poster-wall__kicker">● {wall("kicker")}</p>
        <h1>{wall("title")}</h1>
        <p>{wall("description")}</p>
        <span className="poster-wall__sticker">{wall("issue")}</span>
      </header>
      <Suspense
        fallback={
          <p className="notice" role="status">
            {t("loading")}
          </p>
        }
      >
        <EventCards searchParams={searchParams} />
      </Suspense>
      <div className="poster-wall__colophon"><div><strong>RAWR MARKET</strong><small>{wall("tagline")}</small></div><span>{wall("location")}</span></div>
      </div>
    </div>
  );
}

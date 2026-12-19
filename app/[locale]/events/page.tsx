import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import EventCards from "@/components/event-cards";
import PageHeading from "@/components/page-heading";
import type { AppLocale } from "@/i18n/routing";
import { contentPageMetadata } from "@/lib/page-metadata";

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
}: {
  params: Promise<{ locale: AppLocale }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Events" });
  return (
    <div className="container page-section">
      <PageHeading>
        <p className="eyebrow">
          <span /> RAW R / EVENTS
        </p>
        <h1>
          {t("title")}
          <span>.</span>
        </h1>
        <p>{t("intro")}</p>
      </PageHeading>
      <Suspense
        fallback={
          <p className="notice" role="status">
            {t("loading")}
          </p>
        }
      >
        <EventCards />
      </Suspense>
    </div>
  );
}

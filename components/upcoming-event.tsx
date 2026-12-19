import { io } from "next/cache";
import { getTranslations } from "next-intl/server";
import UpcomingEventPoster from "@/components/upcoming-event-poster";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { getEvents } from "@/lib/backend";
import {
  eventDate,
  formatUpcomingDate,
  imageUrl,
  nextUpcomingEvent,
} from "@/lib/events";

export default async function UpcomingEvent({ locale }: { locale: AppLocale }) {
  await io();
  const t = await getTranslations({ locale, namespace: "Upcoming" });
  const fallback = await getTranslations({ locale, namespace: "Fallback" });
  let event;
  let unavailable = false;
  try {
    event = nextUpcomingEvent(await getEvents(locale), new Date());
  } catch {
    unavailable = true;
  }

  const dateOnly = event && /^\d{4}-\d{2}-\d{2}$/.test(event.event_start);
  const dateTime =
    event &&
    (dateOnly ? event.event_start : eventDate(event.event_start).toISOString());
  return (
    <section
      className="container upcoming-event"
      aria-labelledby="upcoming-event-heading"
    >
      <div className="upcoming-event__frame">
        <div className="upcoming-event__window-header" aria-hidden="true">
          <span>upcoming_event / preview.exe</span>
          <span>— □ ×</span>
        </div>
        <div className="upcoming-event__content">
          <p className="upcoming-event__label">
            <span aria-hidden="true">&#x2733;&#xFE0E;</span> {t("label")}
          </p>
          {event ? (
            <>
              <h2 id="upcoming-event-heading" lang={event.name_language}>
                {event.name}
                <span>.</span>
              </h2>
              <div className="upcoming-event__facts">
                <div>
                  <span>{t("date")}</span>
                  <time dateTime={dateTime}>
                    {formatUpcomingDate(event.event_start, locale)}
                  </time>
                </div>
                {event.location && (
                  <div>
                    <span>{t("location")}</span>
                    <p lang={locale === "en" ? "hu" : undefined}>
                      {event.location}
                    </p>
                  </div>
                )}
              </div>
              {event.name_language !== locale && (
                <p className="upcoming-event__note">{fallback("notice")}</p>
              )}
              <Link
                className="button button--primary upcoming-event__cta"
                href={{
                  pathname: "/events/[id]",
                  params: { id: String(event.id) },
                }}
              >
                {t("details")} <span aria-hidden="true">&#x2197;&#xFE0E;</span>
              </Link>
            </>
          ) : (
            <>
              <h2 id="upcoming-event-heading">
                {t(unavailable ? "errorTitle" : "emptyTitle")}
                <span>.</span>
              </h2>
              <p className="upcoming-event__message">
                {t(unavailable ? "errorText" : "emptyText")}
              </p>
              <Link
                className="button button--primary upcoming-event__cta"
                href="/events"
              >
                {t("allEvents")}{" "}
                <span aria-hidden="true">&#x2197;&#xFE0E;</span>
              </Link>
            </>
          )}
        </div>
        <UpcomingEventPoster
          src={event?.poster_url ? imageUrl(event.poster_url) : null}
          alt={event ? t("poster", { name: event.name }) : ""}
        />
      </div>
    </section>
  );
}

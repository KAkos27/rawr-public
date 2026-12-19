import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { eventDate, formatEventDate, imageUrl, type Event } from "@/lib/events";

export default function EventCard({ event }: { event: Event }) {
  const locale = useLocale();
  const t = useTranslations("Events");
  const fallback = useTranslations("Fallback");
  const href = {
    pathname: "/events/[id]" as const,
    params: { id: String(event.id) },
  };
  return (
    <article className="event-card">
      <div className="card-window-header" aria-hidden="true">
        <span>event / preview.exe</span>
        <span>— □ ×</span>
      </div>
      <Link
        className="event-card__image"
        href={href}
        tabIndex={-1}
        aria-hidden="true"
      >
        <Image
          src={imageUrl(event.poster_url)}
          alt=""
          fill
          unoptimized
          sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw"
        />
      </Link>
      <div className="event-card__body">
        <p className="event-card__date">
          <time dateTime={eventDate(event.event_start).toISOString()}>
            {formatEventDate(event.event_start, locale)}
          </time>
        </p>
        <h2 lang={event.name_language}>
          <Link href={href}>{event.name}</Link>
        </h2>
        {event.content_language !== locale && <p>{fallback("notice")}</p>}
        {event.location && (
          <p className="event-card__end">
            {t("location")}:{" "}
            <span lang={locale === "en" ? "hu" : undefined}>
              {event.location}
            </span>
          </p>
        )}
        <p className="event-card__end">
          {t("end")}: {formatEventDate(event.event_end, locale)}
        </p>
        <Link className="text-link" href={href}>
          {t("details")} <span aria-hidden="true">&#x2197;&#xFE0E;</span>
        </Link>
      </div>
    </article>
  );
}

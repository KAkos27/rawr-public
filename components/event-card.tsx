import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { eventDate, formatUpcomingDate, imageUrl, type Event } from "@/lib/events";

export default function EventCard({ event, index }: { event: Event; index: number }) {
  const locale = useLocale();
  const t = useTranslations("Events");
  const fallback = useTranslations("Fallback");
  const href = { pathname: "/events/[id]" as const, params: { id: String(event.id) } };
  const dateTime = /^\d{4}-\d{2}-\d{2}$/.test(event.event_start) ? event.event_start : eventDate(event.event_start).toISOString();
  return <article className="poster-card">
    <div className="poster-card__index"><span>{String(index + 1).padStart(2, "0")} / {event.location || "RAWR MARKET"}</span><span /></div>
    <Link className="poster-card__poster" href={href} tabIndex={-1} aria-hidden="true">
      <Image src={imageUrl(event.poster_url)} alt="" fill unoptimized sizes="(max-width: 700px) 90vw, 32vw" />
      <span className="poster-card__tape" />
    </Link>
    <div className="poster-card__strip"><time dateTime={dateTime}>{formatUpcomingDate(event.event_start, locale)}</time><span aria-hidden="true">↗&#xFE0E;</span></div>
    <h2 lang={event.name_language}><Link href={href}>{event.name}</Link></h2>
    {event.content_language !== locale && <p className="poster-card__fallback">{fallback("notice")}</p>}
    <Link href={href} className="poster-card__link">{t("details")} <span aria-hidden="true">↗&#xFE0E;</span></Link>
  </article>;
}

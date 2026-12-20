import Image from "next/image";
import { io } from "next/cache";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { getEvents } from "@/lib/backend";
import { eventDate, formatUpcomingDate, imageUrl, nextUpcomingEvent } from "@/lib/events";
import type { ReactNode } from "react";
import CollageImage from "@/components/collage-image";
import BrowserChrome from "@/components/browser-chrome";

const eventDoodle = String.raw`         __
        /  )
          /
    _____/_____
   /           \
  /_____________\
 .   RAW / R   +`;

function Window({ title, className = "", children }: { title: string; className?: string; children: ReactNode }) {
  return <div className={`event-window ${className}`}>
    <div className="event-window__bar"><span>{title}</span><div className="event-window__controls" aria-hidden="true"><span>−</span><span>□</span><span>×</span></div></div>
    {children}
  </div>;
}

export default async function UpcomingEvent({ locale }: { locale: AppLocale }) {
  await io();
  const t = await getTranslations({ locale, namespace: "Upcoming" });
  const d = await getTranslations({ locale, namespace: "Redesign" });
  const fallback = await getTranslations({ locale, namespace: "Fallback" });
  const detailsText = await getTranslations({ locale, namespace: "Events" });
  let event;
  let unavailable = false;
  try { event = nextUpcomingEvent(await getEvents(locale), new Date()); } catch { unavailable = true; }
  const dateOnly = event && /^\d{4}-\d{2}-\d{2}$/.test(event.event_start);
  const dateTime = event && (dateOnly ? event.event_start : eventDate(event.event_start).toISOString());
  const photos = event?.promo_images.slice(0, 2) ?? [];

  return <section className="upcoming-event" aria-labelledby="upcoming-event-heading">
    <BrowserChrome />
    <div className="upcoming-event__inner">
      <p className="upcoming-event__label">✦ {d("upcomingLabel")} ✦</p>
      <h2 id="upcoming-event-heading" lang={event?.name_language}>{event ? event.name : t(unavailable ? "errorTitle" : "emptyTitle")}</h2>
      <p className="upcoming-event__categories">{d("categories")}</p>
      {event ? <div className="upcoming-event__grid">
        <div className="upcoming-event__poster-column">
          <Window title="★ THE_MAIN_EVENT / poster.jpg" className="event-window--poster">
            <CollageImage key={event.poster_url} className="event-window__poster" src={imageUrl(event.poster_url)} alt={t("poster", { name: event.name })} fallback={d("missingPhoto")} />
          </Window>
          <Image className="upcoming-event__heart upcoming-event__heart--poster" src="/redesign/heart.png" alt="" width={60} height={58} />
          <Window title="✦ EVENT_DETAILS" className="event-window--details"><div className="event-window__details">
            <time dateTime={dateTime}>{formatUpcomingDate(event.event_start, locale)}</time>
            {event.location && <p>{event.location}</p>}
            <div className="event-window__doodle" aria-hidden="true"><div className="event-window__separator">✦ &nbsp; RAW / R &nbsp; ✦</div><pre>{eventDoodle}</pre></div>
          </div></Window>
        </div>
        <div className="upcoming-event__photo-column">
          {[0, 1].map(index => <Window key={index} title={`${index === 0 ? "♥" : "✦"} MARKET_CAM / 0${index + 1}.jpg`} className="event-window--photo">
            <CollageImage key={photos[index] || index} className="event-window__photo" src={photos[index] ? imageUrl(photos[index]) : null} alt={detailsText("promo", { name: event.name, number: index + 1 })} fallback={d("missingPhoto")} />
          </Window>)}
          <Image className="upcoming-event__heart upcoming-event__heart--photo" src="/redesign/heart.png" alt="" width={60} height={58} />
        </div>
        <div className="upcoming-event__info-column">
          <Window title="♥ EVENT_DETAILS.TXT" className="event-window--copy"><div className="event-window__copy">
            <h3>{detailsText("about")}</h3>
            {event.content_language !== locale && <p>{fallback("notice")}</p>}
            {event.description ? <div lang={event.description_language} className="rich-text" dangerouslySetInnerHTML={{ __html: event.description }} /> : <p>{d("noDescription")}</p>}
          </div></Window>
          <Window title="‼ DONT_MISS_IT" className="event-window--link"><div className="event-window__link-content"><p>{d("irlDescription")}</p><Link href={{ pathname: "/events/[id]", params: { id: String(event.id) } }} className="upcoming-event__cta">{d("viewEvent")} <span aria-hidden="true">↗&#xFE0E;</span></Link></div></Window>
        </div>
      </div> : <div className="upcoming-event__empty"><p>{t(unavailable ? "errorText" : "emptyText")}</p><Link className="upcoming-event__cta" href="/events">{d("browse")} <span aria-hidden="true">↗&#xFE0E;</span></Link></div>}
    </div>
  </section>;
}

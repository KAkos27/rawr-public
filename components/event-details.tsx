import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { getEvent } from "@/lib/backend";
import { eventDate, formatEventDate, imageUrl } from "@/lib/events";
import { absoluteSiteUrl } from "@/lib/site";
import AsciiDecoration from "@/components/ascii-decoration";
import VhsImageFrame from "@/components/vhs-image-frame";

export default async function EventDetails({
  params,
}: {
  params: Promise<{ id: string; locale: "hu" | "en" }>;
}) {
  const { id, locale } = await params;
  const t = await getTranslations({ locale, namespace: "Events" });
  const fallback = await getTranslations({ locale, namespace: "Fallback" });
  const common = await getTranslations({ locale, namespace: "Common" });
  const event = await getEvent(id, locale);
  if (!event) notFound();
  const homeUrl = absoluteSiteUrl(`/${locale}`);
  const eventsUrl = absoluteSiteUrl(
    locale === "hu" ? "/hu/esemenyek" : "/en/events",
  );
  const eventUrl = absoluteSiteUrl(
    `${locale === "hu" ? "/hu/esemenyek" : "/en/events"}/${event.id}`,
  );

  return (
    <article className="container page-section event-detail">
      {event.available_languages.includes(locale) &&
        homeUrl &&
        eventsUrl &&
        eventUrl && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                itemListElement: [
                  {
                    "@type": "ListItem",
                    position: 1,
                    name: common("home"),
                    item: homeUrl,
                  },
                  {
                    "@type": "ListItem",
                    position: 2,
                    name: common("events"),
                    item: eventsUrl,
                  },
                  {
                    "@type": "ListItem",
                    position: 3,
                    name: event.name,
                    item: eventUrl,
                  },
                ],
              }).replace(/</g, "\\u003c"),
            }}
          />
        )}
      <nav className="breadcrumbs" aria-label={t("breadcrumbs")}>
        <ol>
          <li>
            <Link href="/">{common("home")}</Link>
          </li>
          <li>
            <Link href="/events">{common("events")}</Link>
          </li>
          <li aria-current="page">{event.name}</li>
        </ol>
      </nav>
      {event.content_language !== locale && (
        <p className="notice">{fallback("notice")}</p>
      )}
      <div className="event-detail__hero">
        <div className="event-detail__intro">
          <p className="eyebrow">
            <span /> RAW R / EVENT
          </p>
          <h1 lang={event.name_language}>
            {event.name}
            <span>.</span>
          </h1>
          <div className="event-detail__dates">
            <div>
              <span>{t("start")}</span>
              <time dateTime={eventDate(event.event_start).toISOString()}>
                {formatEventDate(event.event_start, locale)}
              </time>
            </div>
            <div>
              <span>{t("finish")}</span>
              <time dateTime={eventDate(event.event_end).toISOString()}>
                {formatEventDate(event.event_end, locale)}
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
          <AsciiDecoration
            variant="footer"
            className="event-detail__header-art"
          />
        </div>
        <div className="event-detail__poster">
          <Image
            src={imageUrl(event.poster_url)}
            alt={t("poster", { name: event.name })}
            fill
            unoptimized
            sizes="(max-width: 800px) 100vw, 50vw"
            preload
          />
        </div>
      </div>

      {event.description && (
        <section className="detail-section detail-section--text">
          <p className="eyebrow">{t("about")}</p>
          <div
            lang={event.description_language}
            className="rich-text"
            dangerouslySetInnerHTML={{ __html: event.description }}
          />
        </section>
      )}

      {event.promo_images.length > 0 && (
        <section className="detail-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">RawR / Promo</p>
              <h2>
                {t("photos")}
                <span>.</span>
              </h2>
            </div>
          </div>
          <div className="gallery-grid">
            {event.promo_images.map((image, index) => (
              <VhsImageFrame
                key={image}
                src={imageUrl(image)}
                alt={t("promo", { name: event.name, number: index + 1 })}
                index={index}
                type="promo"
              />
            ))}
          </div>
        </section>
      )}

      {event.competitors.length > 0 && (
        <section
          className="detail-section"
          id="competitors"
          aria-labelledby="competitors-heading"
        >
          <div className="section-heading">
            <div>
              <p className="eyebrow">{t("contest")}</p>
              <h2 id="competitors-heading">
                {t("competitors")}
                <span>.</span>
              </h2>
              <p className="vote-status">
                {t(event.is_voting_open ? "open" : "closed")}
              </p>
            </div>
          </div>
          <div className="competitor-grid">
            {event.competitors.map((competitor, index) => (
              <article className="competitor-card" key={competitor.id}>
                <div className="card-window-header" aria-hidden="true">
                  <span>outfit_{index + 1} / preview.exe</span>
                  <span>— □ ×</span>
                </div>
                <div className="competitor-card__image">
                  {competitor.images[0] ? (
                    <Image
                      src={imageUrl(competitor.images[0])}
                      alt={t("outfit", { name: competitor.name })}
                      fill
                      unoptimized
                      sizes="(max-width: 700px) 50vw, 25vw"
                    />
                  ) : (
                    <span aria-hidden="true">RAWR</span>
                  )}
                </div>
                <div className="competitor-card__body">
                  <span>#{String(index + 1).padStart(2, "0")}</span>
                  <h3>{competitor.name}</h3>
                  {event.is_voting_open && (
                    <Link
                      className="competitor-card__vote"
                      href={{
                        pathname: "/events/[id]/vote/[competitorId]",
                        params: {
                          id: String(event.id),
                          competitorId: String(competitor.id),
                        },
                      }}
                      aria-label={t("voteFor", { name: competitor.name })}
                    >
                      {t("vote")}{" "}
                      <span aria-hidden="true">&#x2197;&#xFE0E;</span>
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {event.event_images.length > 0 && (
        <section className="detail-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{t("snapshots")}</p>
              <h2>
                {t("gallery")}
                <span>.</span>
              </h2>
            </div>
          </div>
          <div className="gallery-grid">
            {event.event_images.map((image, index) => (
              <VhsImageFrame
                key={image}
                src={imageUrl(image)}
                alt={t("photo", { name: event.name, number: index + 1 })}
                index={index}
                type="event"
              />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

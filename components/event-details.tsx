import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { getEvent } from "@/lib/backend";
import { eventDate, formatUpcomingDate, imageUrl } from "@/lib/events";
import { absoluteSiteUrl } from "@/lib/site";
import VhsImageFrame from "@/components/vhs-image-frame";

export default async function EventDetails({ params }: {
  params: Promise<{ id: string; locale: "hu" | "en" }>;
}) {
  const { id, locale } = await params;
  const [t, design, fallback, common] = await Promise.all([
    getTranslations({ locale, namespace: "Events" }),
    getTranslations({ locale, namespace: "EventFile" }),
    getTranslations({ locale, namespace: "Fallback" }),
    getTranslations({ locale, namespace: "Common" }),
  ]);
  const event = await getEvent(id, locale);
  if (!event) notFound();
  const homeUrl = absoluteSiteUrl(`/${locale}`);
  const eventsUrl = absoluteSiteUrl(locale === "hu" ? "/hu/esemenyek" : "/en/events");
  const eventUrl = absoluteSiteUrl(`${locale === "hu" ? "/hu/esemenyek" : "/en/events"}/${event.id}`);
  const fileNumber = String(event.id).padStart(4, "0");
  const previews = event.promo_images.slice(0, 2);
  const canVote = Boolean(event.is_voting_open && event.competitors.length);
  const sections = [
    { id: "about-event", label: t("about"), file: "event_details.txt" },
    ...(event.promo_images.length ? [{ id: "event-promo", label: t("photos"), file: "promo_images/" }] : []),
    ...(event.competitors.length ? [{ id: "competitors", label: t("contest"), file: "outfit_vote.exe" }] : []),
    ...(event.event_images.length ? [{ id: "event-gallery", label: t("gallery"), file: "memory_card/" }] : []),
  ];
  const dateTime = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : eventDate(value).toISOString();

  return <article className="event-detail event-file">
    {event.available_languages.includes(locale) && homeUrl && eventsUrl && eventUrl && <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: common("home"), item: homeUrl },
          { "@type": "ListItem", position: 2, name: common("events"), item: eventsUrl },
          { "@type": "ListItem", position: 3, name: event.name, item: eventUrl },
        ],
      }).replace(/</g, "\\u003c") }}
    />}
    <div className="container event-file__inner">
      <div className="event-file__topline">
        <nav className="breadcrumbs" aria-label={t("breadcrumbs")}><ol>
          <li><Link href="/">{common("home")}</Link></li>
          <li><Link href="/events">{common("events")}</Link></li>
          <li aria-current="page">{event.name}</li>
        </ol></nav>
        <span className="event-file__number">EVENT_FILE / {fileNumber}</span>
      </div>
      {event.content_language !== locale && <p className="notice event-file__fallback">{fallback("notice")}</p>}

      <header className="event-file__hero">
        <div className="event-file__intro">
          <p className="event-file__eyebrow">RAW R / {design("file")}</p>
          <h1 lang={event.name_language}>{event.name}<span>.</span></h1>
          <div className="event-file__ticket">
            <div className="event-file__ticket-title"><span>✦ {design("whenWhere")}</span><span aria-hidden="true">{fileNumber} / HU</span></div>
            <dl className="event-file__facts">
              <div><dt>{t("start")}</dt><dd><time dateTime={dateTime(event.event_start)}>{formatUpcomingDate(event.event_start, locale)}</time></dd></div>
              <div><dt>{t("finish")}</dt><dd><time dateTime={dateTime(event.event_end)}>{formatUpcomingDate(event.event_end, locale)}</time></dd></div>
              {event.location && <div><dt>{t("location")}</dt><dd>{event.location}</dd></div>}
            </dl>
            <div className="event-file__barcode" aria-hidden="true" />
          </div>
          <div className="event-file__hero-actions">
            {canVote && <a className="event-file__button event-file__button--pink" href="#competitors">{design("voteAction")} <span aria-hidden="true">↗&#xFE0E;</span></a>}
            <a className="event-file__button" href="#about-event">{design("detailsAction")} <span aria-hidden="true">↓</span></a>
          </div>
          <Link className="event-file__back" href="/events">← {design("back")}</Link>
        </div>
        <div className="event-file__collage">
          <div className="event-file__poster-paper">
            <span className="event-file__tape" aria-hidden="true" />
            <div className="event-file__poster"><Image src={imageUrl(event.poster_url)} alt={t("poster", { name: event.name })} fill unoptimized sizes="(max-width: 700px) 85vw, 42vw" preload /></div>
            <span className="event-file__poster-caption">RAWR MARKET / {fileNumber}</span>
          </div>
          {previews.map((image, index) => <div className={`event-file__preview event-file__preview--${index + 1}`} key={image} aria-hidden="true"><div><Image src={imageUrl(image)} alt="" fill unoptimized sizes="(max-width: 700px) 25vw, 150px" /></div><span>CAM_0{index + 1}.JPG</span></div>)}
          <Image className="event-file__heart" src="/redesign/heart.png" alt="" width={72} height={70} />
          <Image className="event-file__star" src="/redesign/ribbon-star.png" alt="" width={48} height={48} unoptimized />
          <span className="event-file__sticker">{canVote ? t("open") : "WORLD WIDE RAWR"}</span>
        </div>
      </header>

      <div className="event-file__desktop">
        <aside className="event-file__sidebar">
          <nav aria-label={design("contents")} className="event-file__directory">
            <h2>{design("contents")}</h2>
            {sections.map((section, index) => <a key={section.id} href={`#${section.id}`}><span>0{index + 1}</span><span>{section.label}<small>{section.file}</small></span><i aria-hidden="true">↘&#xFE0E;</i></a>)}
          </nav>
          <div className="event-file__signature" aria-hidden="true"><span>♥&#xFE0E;</span><strong>RAWR MARKET</strong><small>community / style / events</small></div>
        </aside>
        <div className="event-file__content">
          <section className="event-file__section event-file__about" id="about-event" aria-labelledby="about-event-heading">
            <div className="event-file__panel-bar"><span>event_details.txt</span><span aria-hidden="true">RAWR / {fileNumber}</span></div>
            <div className="event-file__notepad"><p className="event-file__kicker">01 / READ ME</p><h2 id="about-event-heading">{t("about")}<span>.</span></h2>
              {event.description ? <div lang={event.description_language} className="rich-text" dangerouslySetInnerHTML={{ __html: event.description }} /> : <p>{design("noDescription")}</p>}
            </div>
          </section>

          {event.promo_images.length > 0 && <section className="event-file__section" id="event-promo" aria-labelledby="event-promo-heading">
            <div className="event-file__section-heading"><div><p className="event-file__kicker">PROMO_IMAGES / JPG</p><h2 id="event-promo-heading">{t("photos")}<span>.</span></h2></div><span>{design("imageCount", { count: event.promo_images.length })}</span></div>
            <div className="gallery-grid event-file__photos">{event.promo_images.map((image, index) => <VhsImageFrame key={image} src={imageUrl(image)} alt={t("promo", { name: event.name, number: index + 1 })} index={index} type="promo" />)}</div>
          </section>}

          {event.competitors.length > 0 && <section className="event-file__section event-file__contest" id="competitors" aria-labelledby="competitors-heading">
            <div className="event-file__contest-banner"><span>OUTFIT_VOTE.EXE</span><span className={event.is_voting_open ? "event-file__live" : ""}>{t(event.is_voting_open ? "open" : "closed")}</span></div>
            <div className="event-file__section-heading"><div><p className="event-file__kicker">{t("contest")}</p><h2 id="competitors-heading">{t("competitors")}<span>.</span></h2></div><span>{String(event.competitors.length).padStart(2, "0")} / OUTFITS</span></div>
            <div className="competitor-grid">{event.competitors.map((competitor, index) => <article className="competitor-card" key={competitor.id}>
              <div className="card-window-header" aria-hidden="true"><span>outfit_{index + 1} / preview.exe</span><span>— □ ×</span></div>
              <div className="competitor-card__image">{competitor.images[0] ? <Image src={imageUrl(competitor.images[0])} alt={t("outfit", { name: competitor.name })} fill unoptimized sizes="(max-width: 700px) 50vw, 25vw" /> : <span aria-hidden="true">RAWR</span>}</div>
              <div className="competitor-card__body"><span>#{String(index + 1).padStart(2, "0")}</span><h3>{competitor.name}</h3>
                {event.is_voting_open && <Link className="competitor-card__vote" href={{ pathname: "/events/[id]/vote/[competitorId]", params: { id: String(event.id), competitorId: String(competitor.id) } }} aria-label={t("voteFor", { name: competitor.name })}>{t("vote")} <span aria-hidden="true">↗&#xFE0E;</span></Link>}
              </div>
            </article>)}</div>
          </section>}

          {event.event_images.length > 0 && <section className="event-file__section event-file__memories" id="event-gallery" aria-labelledby="event-gallery-heading">
            <div className="event-file__section-heading"><div><p className="event-file__kicker">MEMORY_CARD / OPEN</p><h2 id="event-gallery-heading">{t("gallery")}<span>.</span></h2></div><span>{design("imageCount", { count: event.event_images.length })}</span></div>
            <div className="gallery-grid event-file__photos">{event.event_images.map((image, index) => <VhsImageFrame key={image} src={imageUrl(image)} alt={t("photo", { name: event.name, number: index + 1 })} index={index} type="event" />)}</div>
          </section>}
          <div className="event-file__end"><span>END_OF_FILE / {fileNumber}</span><a href="#main">{design("top")} ↑</a></div>
        </div>
      </div>
    </div>
  </article>;
}

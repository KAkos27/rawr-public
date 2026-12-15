import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getEvent } from "@/lib/backend";
import { eventDate, formatEventDate, imageUrl } from "@/lib/events";
import { absoluteSiteUrl } from "@/lib/site";

export default async function EventDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const event = await getEvent(id);
  if (!event) notFound();
  const homeUrl = absoluteSiteUrl("/");
  const eventsUrl = absoluteSiteUrl("/events");
  const eventUrl = absoluteSiteUrl(`/events/${event.id}`);

  return (
    <article className="container page-section event-detail">
      {homeUrl && eventsUrl && eventUrl && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Kezdőlap", item: homeUrl },
              { "@type": "ListItem", position: 2, name: "Események", item: eventsUrl },
              { "@type": "ListItem", position: 3, name: event.name, item: eventUrl },
            ],
          }).replace(/</g, "\\u003c") }}
        />
      )}
      <nav className="breadcrumbs" aria-label="Morzsanavigáció">
        <ol>
          <li><Link href="/">Kezdőlap</Link></li>
          <li><Link href="/events">Események</Link></li>
          <li aria-current="page">{event.name}</li>
        </ol>
      </nav>
      <div className="event-detail__hero">
        <div className="event-detail__intro">
          <p className="eyebrow"><span /> RAW R / EVENT</p>
          <h1>{event.name}<span>.</span></h1>
          <div className="event-detail__dates">
            <div><span>Kezdés</span><time dateTime={eventDate(event.event_start).toISOString()}>{formatEventDate(event.event_start)}</time></div>
            <div><span>Vége</span><time dateTime={eventDate(event.event_end).toISOString()}>{formatEventDate(event.event_end)}</time></div>
            {event.location && <div><span>Helyszín</span><p>{event.location}</p></div>}
          </div>
        </div>
        <div className="event-detail__poster">
          <Image src={imageUrl(event.poster_url)} alt={`${event.name} plakátja`} fill unoptimized sizes="(max-width: 800px) 100vw, 50vw" preload />
        </div>
      </div>

      {event.description && (
        <section className="detail-section detail-section--text">
          <p className="eyebrow">Az eseményről</p>
          <div className="rich-text" dangerouslySetInnerHTML={{ __html: event.description }} />
        </section>
      )}

      {event.promo_images.length > 0 && (
        <section className="detail-section">
          <div className="section-heading"><div><p className="eyebrow">RawR / Promo</p><h2>Az esemény képei<span>.</span></h2></div></div>
          <div className="gallery-grid">
            {event.promo_images.map((image, index) => (
              <div className="gallery-grid__image" key={image}>
                <Image src={imageUrl(image)} alt={`${event.name} – ${index + 1}. promóciós kép`} fill unoptimized sizes="(max-width: 700px) 100vw, 33vw" />
              </div>
            ))}
          </div>
        </section>
      )}

      {event.competitors.length > 0 && (
        <section className="detail-section" id="competitors" aria-labelledby="competitors-heading">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Outfit verseny</p>
              <h2 id="competitors-heading">A versenyzők<span>.</span></h2>
              <p className="vote-status">{event.is_voting_open ? "A szavazás nyitva van." : "A szavazás jelenleg zárva van."}</p>
            </div>
          </div>
          <div className="competitor-grid">
            {event.competitors.map((competitor, index) => (
              <article className="competitor-card" key={competitor.id}>
                <div className="competitor-card__image">
                  {competitor.images[0] ? (
                    <Image src={imageUrl(competitor.images[0])} alt={`${competitor.name} outfitje`} fill unoptimized sizes="(max-width: 700px) 50vw, 25vw" />
                  ) : <span aria-hidden="true">RAWR</span>}
                </div>
                <div className="competitor-card__body">
                  <span>#{String(index + 1).padStart(2, "0")}</span>
                  <h3>{competitor.name}</h3>
                  {event.is_voting_open && (
                    <Link
                      className="competitor-card__vote"
                      href={`/events/${event.id}/vote/${competitor.id}`}
                      aria-label={`Szavazok rá: ${competitor.name}`}
                    >
                      Szavazok rá <span aria-hidden="true">↗</span>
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
          <div className="section-heading"><div><p className="eyebrow">Pillanatképek</p><h2>Galéria<span>.</span></h2></div></div>
          <div className="gallery-grid">
            {event.event_images.map((image, index) => (
              <div className="gallery-grid__image" key={image}>
                <Image src={imageUrl(image)} alt={`${event.name} – ${index + 1}. kép`} fill unoptimized sizes="(max-width: 700px) 100vw, 33vw" />
              </div>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

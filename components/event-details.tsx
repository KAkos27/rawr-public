import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eventDate, formatEventDate, imageUrl, type Event } from "@/lib/events";

export default async function EventDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const response = await fetch(`${process.env.BACKEND_URL}/api/events/${id}`);
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error("Az eseményt nem sikerült betölteni.");
  const event: Event = await response.json();

  return (
    <article className="container page-section event-detail">
      <Link className="back-link" href="/events"><span aria-hidden="true">←</span> Vissza az eseményekhez</Link>
      <div className="event-detail__hero">
        <div className="event-detail__intro">
          <p className="eyebrow"><span /> RAW R / EVENT</p>
          <h1>{event.name}<span>.</span></h1>
          <div className="event-detail__dates">
            <div><span>Kezdés</span><time dateTime={eventDate(event.event_start).toISOString()}>{formatEventDate(event.event_start)}</time></div>
            <div><span>Vége</span><time dateTime={eventDate(event.event_end).toISOString()}>{formatEventDate(event.event_end)}</time></div>
          </div>
        </div>
        <div className="event-detail__poster">
          <Image src={imageUrl(event.poster_url)} alt={`${event.name} plakátja`} fill sizes="(max-width: 800px) 100vw, 50vw" priority />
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
                <Image src={imageUrl(image)} alt={`${event.name} – ${index + 1}. promóciós kép`} fill sizes="(max-width: 700px) 100vw, 33vw" />
              </div>
            ))}
          </div>
        </section>
      )}

      {event.competitors.length > 0 && (
        <section className="detail-section">
          <div className="section-heading"><div><p className="eyebrow">Outfit verseny</p><h2>A versenyzők<span>.</span></h2></div></div>
          <div className="competitor-grid">
            {event.competitors.map((competitor, index) => (
              <article className="competitor-card" key={competitor.id}>
                <div className="competitor-card__image">
                  {competitor.images[0] ? (
                    <Image src={imageUrl(competitor.images[0])} alt="" fill sizes="(max-width: 700px) 50vw, 25vw" />
                  ) : <span aria-hidden="true">RAWR</span>}
                </div>
                <div className="competitor-card__body"><span>#{String(index + 1).padStart(2, "0")}</span><h3>{competitor.name}</h3></div>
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
                <Image src={imageUrl(image)} alt={`${event.name} – ${index + 1}. kép`} fill sizes="(max-width: 700px) 100vw, 33vw" />
              </div>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

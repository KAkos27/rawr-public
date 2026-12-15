import Link from "next/link";
import { contentPageMetadata } from "@/lib/page-metadata";
import { CONTACT_EMAIL, SOCIAL_LINKS } from "@/lib/site";

export const metadata = contentPageMetadata(
  "Kapcsolat",
  "Kapcsolat a RawR Markettel: kérdezz a budapesti vintage és Y2K eseményekről e-mailben, Instagramon vagy Facebookon.",
  "/kapcsolat",
);

export default function ContactPage() {
  return (
    <div className="container page-section info-page">
      <header className="page-heading">
        <p className="eyebrow"><span /> RAW R / KAPCSOLAT</p>
        <h1>Kapcsolat<span>.</span></h1>
        <p>Kérdésed van egy eseményről vagy a RawR Marketről? Írj nekünk e-mailben vagy a közösségi oldalainkon.</p>
      </header>

      <div className="contact-grid">
        <a className="contact-card contact-card--email" href={`mailto:${CONTACT_EMAIL}`}>
          <span className="contact-card__top">E-MAIL <span aria-hidden="true">↗</span></span>
          <span className="contact-card__title">Írj nekünk</span>
          <span className="contact-card__text">{CONTACT_EMAIL}</span>
          <span className="contact-card__action">E-mail írása <span aria-hidden="true">→</span></span>
        </a>
        <a className="contact-card" href={SOCIAL_LINKS.instagram}>
          <span className="contact-card__top">01 / KÖZÖSSÉG <span aria-hidden="true">↗</span></span>
          <span className="contact-card__title">Instagram</span>
          <span className="contact-card__text">Kövess minket, vagy írj nekünk Instagramon.</span>
          <span className="contact-card__action">Profil megnyitása <span aria-hidden="true">→</span></span>
        </a>
        <a className="contact-card" href={SOCIAL_LINKS.facebook}>
          <span className="contact-card__top">02 / KÖZÖSSÉG <span aria-hidden="true">↗</span></span>
          <span className="contact-card__title">Facebook</span>
          <span className="contact-card__text">Kövess minket, vagy írj nekünk Facebookon.</span>
          <span className="contact-card__action">Oldal megnyitása <span aria-hidden="true">→</span></span>
        </a>
      </div>

      <div className="info-page__more">
        <p>Az eseményekkel kapcsolatos részleteket a közzétett adatlapokon is megtalálod.</p>
        <Link className="text-link" href="/events">Események <span aria-hidden="true">→</span></Link>
      </div>
    </div>
  );
}

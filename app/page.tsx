import Link from "next/link";
import Image from "next/image";
import brandMark from "@/public/rawr-logo.png";
import type { Metadata } from "next";
import { absoluteSiteUrl, CONTACT_EMAIL, SITE_DESCRIPTION, SITE_NAME, SOCIAL_LINKS } from "@/lib/site";

const canonical = absoluteSiteUrl("/");
const brandImage = absoluteSiteUrl("/rawr-logo.png");

export const metadata: Metadata = {
  ...(canonical ? { alternates: { canonical } } : {}),
  openGraph: {
    type: "website", locale: "hu_HU", siteName: SITE_NAME,
    title: "RawR Market | Vintage és Y2K ruhavásár Budapesten",
    description: SITE_DESCRIPTION,
    ...(canonical ? { url: canonical } : {}),
    ...(brandImage ? { images: [{ url: brandImage, width: 512, height: 512, alt: "RawR Market logó" }] } : {}),
  },
};

export default function Home() {
  return (
    <>
      {canonical && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              { "@type": "WebSite", "@id": `${canonical}#website`, url: canonical, name: SITE_NAME, inLanguage: "hu-HU" },
              { "@type": "Organization", "@id": `${canonical}#organization`, url: canonical, name: SITE_NAME, logo: brandImage, email: CONTACT_EMAIL, sameAs: [SOCIAL_LINKS.instagram, SOCIAL_LINKS.facebook] },
            ],
          }).replace(/</g, "\\u003c") }}
        />
      )}
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__content">
            <p className="eyebrow"><span /> Közösség. Stílus. Események.</p>
            <h1>Ez itt a<br /><em>RawR</em> Market<span>.</span></h1>
            <p className="hero__description">
              Vintage és Y2K ruhavásár Budapesten, ahol resellerek használt ruhái és a 2000-es évek stílusa találkozik.
            </p>
            <Link className="button button--primary" href="/events">
              Események felfedezése <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <div className="hero__art" aria-hidden="true">
            <span className="hero__art-label">RAW / R</span>
            <Image src={brandMark} alt="" preload sizes="(max-width: 700px) 65vw, 430px" />
            <span className="hero__art-index">01 / THE COMMUNITY</span>
          </div>
        </div>
      </section>
      <section className="container home-intro">
        <p className="eyebrow">A következő fejezet</p>
        <div className="home-intro__body">
          <h2>Találkozzunk<br />a következőn<span>.</span></h2>
          <div>
            <p>Fedezd fel a RawR Market eseményeit, a ruhavásárok részleteit és a korábbi eseményeket.</p>
            <Link className="text-link" href="/events">Összes esemény <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>
    </>
  );
}

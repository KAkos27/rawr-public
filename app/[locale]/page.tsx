import Image from "next/image";
import { Suspense } from "react";
import UpcomingEvent from "@/components/upcoming-event";
import HeroAsciiArt from "@/components/hero-ascii-art";
import AsciiDecoration from "@/components/ascii-decoration";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { contentPageMetadata } from "@/lib/page-metadata";
import {
  absoluteSiteUrl,
  CONTACT_EMAIL,
  SITE_NAME,
  SOCIAL_LINKS,
} from "@/lib/site";
import brandMark from "@/public/rawr-logo.png";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: AppLocale }>;
}) {
  const { locale } = await params;
  const [t, common] = await Promise.all([
    getTranslations({ locale, namespace: "Home" }),
    getTranslations({ locale, namespace: "Common" }),
  ]);
  return contentPageMetadata(t("title"), common("siteDescription"), locale, {
    hu: "/hu",
    en: "/en",
  });
}
export default async function Home({
  params,
}: {
  params: Promise<{ locale: AppLocale }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Home" });
  const canonical = absoluteSiteUrl(`/${locale}`);
  const image = absoluteSiteUrl("/rawr-logo.png");
  return (
    <>
      {canonical && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "WebSite",
                  "@id": `${canonical}#website`,
                  url: canonical,
                  name: SITE_NAME,
                  inLanguage: locale,
                },
                {
                  "@type": "Organization",
                  "@id": `${canonical}#organization`,
                  url: canonical,
                  name: SITE_NAME,
                  logo: image,
                  email: CONTACT_EMAIL,
                  sameAs: [SOCIAL_LINKS.instagram, SOCIAL_LINKS.facebook],
                },
              ],
            }).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <section className="hero">
        <HeroAsciiArt />
        <div className="container hero__inner">
          <div className="hero__content">
            <p className="eyebrow">
              <span /> {t("eyebrow")}
            </p>
            <h1>
              {t("heading")}
              <br />
              <em>RawR</em> Market<span>.</span>
            </h1>
            <p className="hero__description">{t("description")}</p>
            <Link className="button button--primary" href="/events">
              {t("discover")} <span aria-hidden="true">&#x2197;&#xFE0E;</span>
            </Link>
          </div>
          <div className="hero__art" aria-hidden="true">
            <div className="hero__art-header">
              <span>rawr_market / preview.exe</span>
              <span aria-hidden="true">— □ ×</span>
            </div>
            <span className="hero__art-label">RAW / R</span>
            <Image
              src={brandMark}
              alt=""
              preload
              sizes="(max-width: 700px) 65vw, 430px"
            />
            <span className="hero__art-index">01 / COMMUNITY</span>
            <span className="hero__art-glitch" />
          </div>
        </div>
      </section>
      <Suspense
        fallback={
          <div className="container upcoming-event">
            <div className="upcoming-event__loading" role="status">
              {(await getTranslations({ locale, namespace: "Upcoming" }))(
                "loading",
              )}
            </div>
          </div>
        }
      >
        <UpcomingEvent locale={locale} />
      </Suspense>
      <section className="container home-intro">
        <p className="eyebrow">{t("next")}</p>
        <div className="home-intro__body">
          <h2>
            {t("meet")}
            <br />
            {t("meet2")}
            <span>.</span>
          </h2>
          <AsciiDecoration variant="page" className="home-intro__art" />
          <div>
            <p>{t("intro")}</p>
            <Link className="text-link" href="/events">
              {t("all")} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

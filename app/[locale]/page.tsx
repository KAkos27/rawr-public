import Image from "next/image";
import { Suspense } from "react";
import UpcomingEvent from "@/components/upcoming-event";
import FitLab from "@/components/fit-lab";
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
  const design = await getTranslations({ locale, namespace: "Redesign" });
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
        <Image className="hero__photo" src="/redesign/hero.png" alt="" fill preload sizes="100vw" />
        <div className="hero__content">
          <p className="hero__eyebrow"><span /> {t("eyebrow")}</p>
          <h1 className="hero__logo-screen">
            <Image className="hero__logo" src="/redesign/wordmark.webp" alt={design("homeTitle")} width={1400} height={601} preload sizes="(max-width: 700px) 90vw, 685px" />
          </h1>
          <p className="hero__description">{t("description")}</p>
          <Link className="hero__button" href="/events">
            {design("browse")}
          </Link>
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
      <FitLab />
    </>
  );
}

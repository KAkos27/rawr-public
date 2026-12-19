import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { contentPageMetadata } from "@/lib/page-metadata";
import { CONTACT_EMAIL, SOCIAL_LINKS } from "@/lib/site";
import PageHeading from "@/components/page-heading";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: AppLocale }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Contact" });
  return contentPageMetadata(t("title"), t("description"), locale, {
    hu: "/hu/kapcsolat",
    en: "/en/contact",
  });
}
export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: AppLocale }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Contact" });
  const common = await getTranslations({ locale, namespace: "Common" });
  return (
    <div className="container page-section info-page">
      <PageHeading artwork="footer">
        <p className="eyebrow">
          <span /> RAW R / {t("title")}
        </p>
        <h1>
          {t("title")}
          <span>.</span>
        </h1>
        <p>{t("intro")}</p>
      </PageHeading>
      <div className="contact-grid">
        <a
          className="contact-card contact-card--email"
          href={`mailto:${CONTACT_EMAIL}`}
        >
          <span className="contact-card__top">
            E-MAIL <span aria-hidden="true">&#x2197;&#xFE0E;</span>
          </span>
          <span className="contact-card__title">{t("write")}</span>
          <span className="contact-card__text">{CONTACT_EMAIL}</span>
          <span className="contact-card__action">
            {t("emailAction")} <span aria-hidden="true">→</span>
          </span>
        </a>
        {(["instagram", "facebook"] as const).map((network, index) => (
          <a
            className="contact-card"
            href={SOCIAL_LINKS[network]}
            key={network}
          >
            <span className="contact-card__top">
              0{index + 1} / {t("community")}{" "}
              <span aria-hidden="true">&#x2197;&#xFE0E;</span>
            </span>
            <span className="contact-card__title">
              {network === "instagram" ? "Instagram" : "Facebook"}
            </span>
            <span className="contact-card__text">{t(network)}</span>
            <span className="contact-card__action">
              {t(network === "instagram" ? "profile" : "page")}{" "}
              <span aria-hidden="true">→</span>
            </span>
          </a>
        ))}
      </div>
      <div className="info-page__more">
        <p>{t("more")}</p>
        <Link className="text-link" href="/events">
          {common("events")} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  );
}

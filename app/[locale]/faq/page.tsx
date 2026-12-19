import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { contentPageMetadata } from "@/lib/page-metadata";
import { CONTACT_EMAIL } from "@/lib/site";
import PageHeading from "@/components/page-heading";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: AppLocale }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Faq" });
  return contentPageMetadata(t("title"), t("description"), locale, {
    hu: "/hu/gyik",
    en: "/en/faq",
  });
}
export default async function FaqPage({
  params,
}: {
  params: Promise<{ locale: AppLocale }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Faq" });
  const common = await getTranslations({ locale, namespace: "Common" });
  const tags = {
    events: (chunks: React.ReactNode) => <Link href="/events">{chunks}</Link>,
    contact: (chunks: React.ReactNode) => <Link href="/contact">{chunks}</Link>,
    email: (chunks: React.ReactNode) => (
      <a href={`mailto:${CONTACT_EMAIL}`}>{chunks}</a>
    ),
    address: CONTACT_EMAIL,
  };
  return (
    <div className="container page-section info-page">
      <PageHeading artwork="hero">
        <p className="eyebrow">
          <span /> RAW R / FAQ
        </p>
        <h1>
          {t("title")}
          <span>.</span>
        </h1>
        <p>{t("intro")}</p>
      </PageHeading>
      <div className="info-layout">
        <div className="faq-list">
          {([1, 2, 3, 4, 5, 6] as const).map((n) => (
            <section className="faq-item" key={n}>
              <span className="faq-item__number" aria-hidden="true">
                0{n}
              </span>
              <div>
                <h2>{t(`q${n}`)}</h2>
                <p>{t.rich(`a${n}`, tags)}</p>
              </div>
            </section>
          ))}
        </div>
        <aside className="info-aside">
          <p className="eyebrow">{t("questions")}</p>
          <h2>
            {t("talk")}
            <span>.</span>
          </h2>
          <p>{t("reach")}</p>
          <Link className="text-link" href="/contact">
            {common("contact")} <span aria-hidden="true">→</span>
          </Link>
        </aside>
      </div>
    </div>
  );
}

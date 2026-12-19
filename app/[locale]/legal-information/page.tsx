import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { contentPageMetadata } from "@/lib/page-metadata";
import PageHeading from "@/components/page-heading";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: AppLocale }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Legal" });
  return {
    ...contentPageMetadata(
      t("title"),
      t("description"),
      locale,
      { hu: "/hu/jogi-informaciok", en: "/en/legal-information" },
      false,
    ),
    robots: { index: false, follow: false },
  };
}
export default async function LegalPage({
  params,
}: {
  params: Promise<{ locale: AppLocale }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Legal" });
  return (
    <div className="container page-section info-page">
      <PageHeading>
        <p className="eyebrow">
          <span /> RAW R / INFO
        </p>
        <h1>
          {t("title")}
          <span>.</span>
        </h1>
      </PageHeading>
      <div className="legal-notice">
        <p>{t("notice")}</p>
        <p>
          {t.rich("contact", {
            contact: (chunks) => <Link href="/contact">{chunks}</Link>,
          })}
        </p>
      </div>
    </div>
  );
}

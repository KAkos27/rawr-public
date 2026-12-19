import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import PageHeading from "@/components/page-heading";
export default function NotFound() {
  const t = useTranslations("NotFound");
  const common = useTranslations("Common");
  return (
    <div className="container page-section">
      <PageHeading artwork="footer">
        <p className="eyebrow">404</p>
        <h1>
          {t("title")}
          <span>.</span>
        </h1>
        <p>{t("description")}</p>
      </PageHeading>
      <Link className="text-link" href="/events">
        {common("events")} <span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}

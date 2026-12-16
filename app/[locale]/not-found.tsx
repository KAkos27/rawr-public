import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
export default function NotFound() {
  const t = useTranslations("NotFound"); const common = useTranslations("Common");
  return <div className="container page-section"><div className="page-heading"><p className="eyebrow">404</p><h1>{t("title")}<span>.</span></h1><p>{t("description")}</p></div><Link className="text-link" href="/events">{common("events")} <span aria-hidden="true">→</span></Link></div>;
}

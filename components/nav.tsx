import Image from "next/image";
import { Suspense } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import LanguageSwitcher from "@/components/language-switcher";
import brandMark from "@/public/rawr-logo.png";

export default function Nav() {
  const t = useTranslations("Common");
  return <header className="site-header"><nav className="container site-nav" aria-label={t("navigation")}>
    <Link className="site-nav__brand" href="/" aria-label={t("homeLabel")}><Image src={brandMark} alt="" width={42} height={42} /><span>RawR <strong>Market</strong><i>.</i></span></Link>
    <div className="site-nav__links"><Link href="/">{t("home")}</Link><Link href="/events">{t("events")} <span aria-hidden="true">↗</span></Link><Suspense fallback={null}><LanguageSwitcher /></Suspense></div>
  </nav></header>;
}

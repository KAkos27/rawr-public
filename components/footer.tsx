import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import brandMark from "@/public/rawr-logo.png";
import { CONTACT_EMAIL, SOCIAL_LINKS } from "@/lib/site";
import FooterAsciiArt from "@/components/footer-ascii-art";

export default function Footer() {
  const t = useTranslations("Common");
  return (
    <footer className="site-footer">
      <FooterAsciiArt />
      <div className="container">
        <div className="site-footer__main">
          <div className="site-footer__brand">
            <Link
              href="/"
              className="site-footer__identity"
              aria-label={t("homeLabel")}
            >
              <Image src={brandMark} alt="" width={64} height={64} />
              <span className="site-footer__name">
                RawR Market<span>.</span>
              </span>
            </Link>
            <p>{t("footerDescription")}</p>
            <a className="site-footer__email" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
          </div>
          <nav
            className="site-footer__navigation"
            aria-label={t("footerNavigation")}
          >
            <div className="site-footer__group">
              <h2>{t("explore")}</h2>
              <ul>
                <li>
                  <Link href="/">{t("home")}</Link>
                </li>
                <li>
                  <Link href="/events">{t("events")}</Link>
                </li>
              </ul>
            </div>
            <div className="site-footer__group">
              <h2>{t("information")}</h2>
              <ul>
                <li>
                  <Link href="/faq">{t("faq")}</Link>
                </li>
                <li>
                  <Link href="/contact">{t("contact")}</Link>
                </li>
                <li>
                  <Link href="/legal-information">{t("legal")}</Link>
                </li>
              </ul>
            </div>
            <div className="site-footer__group">
              <h2>{t("follow")}</h2>
              <ul>
                <li>
                  <a href={SOCIAL_LINKS.instagram}>
                    Instagram <span aria-hidden="true">&#x2197;&#xFE0E;</span>
                  </a>
                </li>
                <li>
                  <a href={SOCIAL_LINKS.facebook}>
                    Facebook <span aria-hidden="true">&#x2197;&#xFE0E;</span>
                  </a>
                </li>
              </ul>
            </div>
          </nav>
        </div>
        <div className="site-footer__bottom">
          <span>© RawR Market</span>
          <span>Budapest / Vintage &amp; Y2K</span>
        </div>
      </div>
    </footer>
  );
}

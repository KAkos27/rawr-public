import Image from "next/image";
import Link from "next/link";
import brandMark from "@/public/rawr-logo.png";
import { CONTACT_EMAIL, SOCIAL_LINKS } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__main">
          <div className="site-footer__brand">
            <Link href="/" className="site-footer__identity" aria-label="RawR Market – kezdőlap">
              <Image src={brandMark} alt="" width={64} height={64} />
              <span className="site-footer__name">RawR Market<span>.</span></span>
            </Link>
            <p>Budapesti vintage és Y2K ruhamarket, ahol a használt ruhák és a 2000-es évek stílusa találkozik.</p>
            <a className="site-footer__email" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </div>

          <nav className="site-footer__navigation" aria-label="Lábléc navigáció">
            <div className="site-footer__group">
              <h2>Fedezd fel</h2>
              <ul>
                <li><Link href="/">Kezdőlap</Link></li>
                <li><Link href="/events">Események</Link></li>
              </ul>
            </div>
            <div className="site-footer__group">
              <h2>Információ</h2>
              <ul>
                <li><Link href="/gyik">Gyakori kérdések</Link></li>
                <li><Link href="/kapcsolat">Kapcsolat</Link></li>
                <li><Link href="/jogi-informaciok">Jogi információk</Link></li>
              </ul>
            </div>
            <div className="site-footer__group">
              <h2>Kövess minket</h2>
              <ul>
                <li><a href={SOCIAL_LINKS.instagram}>Instagram <span aria-hidden="true">↗</span></a></li>
                <li><a href={SOCIAL_LINKS.facebook}>Facebook <span aria-hidden="true">↗</span></a></li>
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

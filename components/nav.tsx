import Link from "next/link";
import Image from "next/image";
import brandMark from "@/public/rawr-logo.png";

export default function Nav() {
  return (
    <header className="site-header">
      <nav className="container site-nav" aria-label="Fő navigáció">
        <Link className="site-nav__brand" href="/" aria-label="RawR Market – kezdőlap">
          <Image src={brandMark} alt="" width={42} height={42} />
          <span>RawR <strong>Market</strong><i>.</i></span>
        </Link>
        <div className="site-nav__links">
          <Link href="/">Kezdőlap</Link>
          <Link href="/events">Események <span aria-hidden="true">↗</span></Link>
        </div>
      </nav>
    </header>
  );
}

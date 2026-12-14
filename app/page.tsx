import Link from "next/link";
import Image from "next/image";
import brandMark from "@/app/apple-icon.png";

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__content">
            <p className="eyebrow"><span /> Közösség. Stílus. Események.</p>
            <h1>Ez itt a<br /><em>RawR</em> Market<span>.</span></h1>
            <p className="hero__description">
              Fedezd fel az eseményeinket, és találkozz velünk személyesen.
            </p>
            <Link className="button button--primary" href="/events">
              Események felfedezése <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <div className="hero__art" aria-hidden="true">
            <span className="hero__art-label">RAW / R</span>
            <Image src={brandMark} alt="" priority sizes="(max-width: 700px) 65vw, 430px" />
            <span className="hero__art-index">01 / THE COMMUNITY</span>
          </div>
        </div>
      </section>
      <section className="container home-intro">
        <p className="eyebrow">A következő fejezet</p>
        <div className="home-intro__body">
          <h2>Találkozzunk<br />a következőn<span>.</span></h2>
          <div>
            <p>Nézd meg a RawR Market eseményeit és a hozzájuk tartozó részleteket.</p>
            <Link className="text-link" href="/events">Összes esemény <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>
    </>
  );
}

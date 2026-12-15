import Link from "next/link";
import { contentPageMetadata } from "@/lib/page-metadata";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata = contentPageMetadata(
  "Gyakori kérdések",
  "Gyakori kérdések a RawR Marketről, a budapesti vintage és Y2K ruhavásárok eseményeiről és az információk eléréséről.",
  "/gyik",
);

export default function FaqPage() {
  return (
    <div className="container page-section info-page">
      <header className="page-heading">
        <p className="eyebrow"><span /> RAW R / GYIK</p>
        <h1>Gyakori kérdések<span>.</span></h1>
        <p>Amit a RawR Marketről és az eseményekről érdemes tudni.</p>
      </header>

      <div className="info-layout">
        <div className="faq-list">
          <section className="faq-item">
            <span className="faq-item__number" aria-hidden="true">01</span>
            <div>
              <h2>Mi az a RawR Market?</h2>
              <p>A RawR Market egy budapesti használt ruha market és eseménysorozat, amely a vintage, a Y2K és a 2000-es évek divatjához kapcsolódik. Az eseményeken resellerek is árulhatják termékeiket.</p>
            </div>
          </section>
          <section className="faq-item">
            <span className="faq-item__number" aria-hidden="true">02</span>
            <div>
              <h2>Hol találom az eseményeket?</h2>
              <p>A közzétett eseményeket és a rendelkezésre álló részleteket az <Link href="/events">Események oldalon</Link> találod. Ugyanitt a korábbi eseményeket is megnézheted, ha még közzé vannak téve.</p>
            </div>
          </section>
          <section className="faq-item">
            <span className="faq-item__number" aria-hidden="true">03</span>
            <div>
              <h2>Hol és mikor lesz a következő market?</h2>
              <p>A helyszín és az időpont eseményenként eltérhet. Nézd meg az adott <Link href="/events">esemény adatlapját</Link>, vagy érdeklődj a közösségi oldalainkon.</p>
            </div>
          </section>
          <section className="faq-item">
            <span className="faq-item__number" aria-hidden="true">04</span>
            <div>
              <h2>Kell belépőt fizetni?</h2>
              <p>A belépési feltételek eseményenként változhatnak. Az aktuális információkat keresd az adott esemény adatlapján vagy a közösségi oldalainkon.</p>
            </div>
          </section>
          <section className="faq-item">
            <span className="faq-item__number" aria-hidden="true">05</span>
            <div>
              <h2>Hogyan érdeklődhetek árusként?</h2>
              <p>Az árusítás lehetőségeiről és az adott esemény feltételeiről a <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> címen vagy a <Link href="/kapcsolat">Kapcsolat oldalon</Link> található közösségi csatornákon érdeklődhetsz.</p>
            </div>
          </section>
          <section className="faq-item">
            <span className="faq-item__number" aria-hidden="true">06</span>
            <div>
              <h2>Hol tudom követni a RawR Marketet?</h2>
              <p>Instagramon és Facebookon is megtalálsz minket. A hivatalos oldalak linkjeit a <Link href="/kapcsolat">Kapcsolat oldalon</Link> találod.</p>
            </div>
          </section>
        </div>

        <aside className="info-aside">
          <p className="eyebrow">Maradt kérdésed?</p>
          <h2>Beszéljünk<span>.</span></h2>
          <p>Keress minket e-mailben vagy a közösségi oldalainkon.</p>
          <Link className="text-link" href="/kapcsolat">Kapcsolat <span aria-hidden="true">→</span></Link>
        </aside>
      </div>
    </div>
  );
}

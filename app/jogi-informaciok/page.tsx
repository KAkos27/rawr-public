import Link from "next/link";
import { contentPageMetadata } from "@/lib/page-metadata";

export const metadata = {
  ...contentPageMetadata(
    "Jogi információk",
    "A RawR Market weboldalának jogi információi.",
    "/jogi-informaciok",
  ),
  robots: { index: false, follow: false },
};

export default function LegalInformationPage() {
  return (
    <div className="container page-section info-page">
      <header className="page-heading">
        <p className="eyebrow"><span /> RAW R / INFORMÁCIÓ</p>
        <h1>Jogi információk<span>.</span></h1>
      </header>
      <div className="legal-notice">
        <p>A részletes jogi dokumentumok jelenleg nem állnak rendelkezésre ezen az oldalon.</p>
        <p>Ha kérdésed van, keress minket a <Link href="/kapcsolat">Kapcsolat oldalon</Link> található elérhetőségeken.</p>
      </div>
    </div>
  );
}

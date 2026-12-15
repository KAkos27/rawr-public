import EventCards from "@/components/event-cards";
import { Suspense } from "react";
import type { Metadata } from "next";
import { absoluteSiteUrl, SITE_NAME } from "@/lib/site";

const canonical = absoluteSiteUrl("/events");
const brandImage = absoluteSiteUrl("/rawr-logo.png");
const description = "Fedezd fel a RawR Market vintage és Y2K ruhavásárait, valamint korábbi eseményeit.";

export const metadata: Metadata = {
  title: "Események",
  description,
  ...(canonical ? { alternates: { canonical } } : {}),
  openGraph: {
    type: "website", locale: "hu_HU", siteName: SITE_NAME,
    title: "Események | RawR Market", description,
    ...(canonical ? { url: canonical } : {}),
    ...(brandImage ? { images: [{ url: brandImage, width: 512, height: 512, alt: "RawR Market logó" }] } : {}),
  },
  twitter: { card: "summary", title: "Események | RawR Market", description, ...(brandImage ? { images: [brandImage] } : {}) },
};

export default function EventsPage() {
  return (
    <div className="container page-section">
      <div className="page-heading">
        <p className="eyebrow"><span /> RAW R / EVENTS</p>
        <h1>Események<span>.</span></h1>
        <p>Minden RawR Market esemény egy helyen.</p>
      </div>
      <Suspense fallback={<p className="notice" role="status">Események betöltése…</p>}>
        <EventCards />
      </Suspense>
    </div>
  );
}

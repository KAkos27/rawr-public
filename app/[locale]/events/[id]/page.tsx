import { Suspense } from "react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { notFound } from "next/navigation";
import EventDetails from "@/components/event-details";
import { getEvent } from "@/lib/backend";
import { formatEventDate, imageUrl } from "@/lib/events";
import { absoluteSiteUrl, SITE_NAME } from "@/lib/site";
import type { AppLocale } from "@/i18n/routing";

type Props = { params: Promise<{ locale: AppLocale; id: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, locale } = await params; const event = await getEvent(id, locale); if (!event) notFound();
  const canonical = absoluteSiteUrl(`/${locale}/${locale === "hu" ? "esemenyek" : "events"}/${event.id}`);
  const hu = absoluteSiteUrl(`/hu/esemenyek/${event.id}`);
  const en = absoluteSiteUrl(`/en/events/${event.id}`);
  const available = event.available_languages.includes(locale);
  const translated = event.available_languages.includes("hu") && event.available_languages.includes("en");
  const image = absoluteSiteUrl(imageUrl(event.poster_url));
  const title = available ? `${event.name} – ${formatEventDate(event.event_start, locale)}` : `${locale === "hu" ? "Esemény részletei" : "Event details"} – ${formatEventDate(event.event_start, locale)}`;
  const description = locale === "hu" ? (available ? `${event.name}: a RawR Market eseménye ${formatEventDate(event.event_start, locale)} időponttól${event.location?.trim() ? `, helyszín: ${event.location.trim()}` : ""}. Eseményinformációk és részletek.` : "RawR Market eseményrészletek. Egyes eseményadatok jelenleg angolul érhetők el.") : available ? `${event.name}: a RawR Market event starting ${formatEventDate(event.event_start, locale)}. Event information and details.` : "RawR Market event details. Some event information is currently available in Hungarian.";
  return { title, description, ...(!available ? { robots: { index: false, follow: true } } : {}), ...(canonical ? { alternates: { canonical, ...(translated && hu && en ? { languages: { hu, en } } : {}) } } : {}), openGraph: { type: "website", locale: locale === "hu" ? "hu_HU" : "en_GB", siteName: SITE_NAME, title, description, ...(canonical ? { url: canonical } : {}), ...(image ? { images: [{ url: image, alt: available && locale === "hu" ? `${event.name} plakátja` : "RawR Market event poster" }] } : {}) }, twitter: { card: image ? "summary_large_image" : "summary", title, description, ...(image ? { images: [image] } : {}) } };
}
export default function EventPage({ params }: Props) {
  const t = useTranslations("Events");
  return <Suspense fallback={<div className="container page-section"><p className="notice" role="status">{t("loadingOne")}</p></div>}><EventDetails params={params} /></Suspense>;
}

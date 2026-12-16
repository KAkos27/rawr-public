import type { Metadata } from "next";
import { absoluteSiteUrl, SITE_NAME } from "@/lib/site";
import type { AppLocale } from "@/i18n/routing";

export function contentPageMetadata(title: string, description: string, locale: AppLocale, paths: { hu: string; en: string }, translated = true): Metadata {
  const canonical = absoluteSiteUrl(paths[locale]);
  const hu = absoluteSiteUrl(paths.hu);
  const en = absoluteSiteUrl(paths.en);
  const image = absoluteSiteUrl("/rawr-logo.png");
  const fullTitle = `${title} | ${SITE_NAME}`;
  return {
    title, description,
    ...(canonical ? { alternates: { canonical, ...(translated && hu && en ? { languages: { hu, en } } : {}) } } : {}),
    openGraph: { type: "website", locale: locale === "hu" ? "hu_HU" : "en_GB", siteName: SITE_NAME, title: fullTitle, description, ...(canonical ? { url: canonical } : {}), ...(image ? { images: [{ url: image, width: 512, height: 512, alt: SITE_NAME }] } : {}) },
    twitter: { card: "summary", title: fullTitle, description, ...(image ? { images: [image] } : {}) },
  };
}

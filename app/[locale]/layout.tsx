import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono, IBM_Plex_Mono, Barlow_Condensed, Orbitron } from "next/font/google";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import Nav from "@/components/nav";
import Footer from "@/components/footer";
import VotingBannerServer from "@/components/voting-banner-server";
import { routing } from "@/i18n/routing";
import { absoluteSiteUrl, getSiteOrigin, SITE_NAME } from "@/lib/site";
import "../globals.scss";

const sans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const interfaceMono = IBM_Plex_Mono({ variable: "--font-interface-mono", subsets: ["latin", "latin-ext"], weight: ["400", "700"] });
const display = Barlow_Condensed({ variable: "--font-display", subsets: ["latin", "latin-ext"], weight: ["700", "900"] });
const tech = Orbitron({ variable: "--font-tech", subsets: ["latin"], weight: ["700", "800"] });
export function generateStaticParams() { return routing.locales.map(locale => ({ locale })); }

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Common" });
  const home = await getTranslations({ locale, namespace: "Home" });
  const origin = getSiteOrigin();
  const image = absoluteSiteUrl("/rawr-logo.png");
  return {
    ...(origin ? { metadataBase: new URL(origin) } : {}),
    title: { default: `RawR Market | ${home("title")}`, template: "%s | RawR Market" },
    description: t("siteDescription"), robots: { index: Boolean(origin), follow: Boolean(origin) },
    openGraph: { type: "website", locale: locale === "en" ? "en_GB" : "hu_HU", siteName: SITE_NAME, title: `RawR Market | ${home("title")}`, description: t("siteDescription"), ...(image ? { images: [{ url: image, width: 512, height: 512, alt: "RawR Market" }] } : {}) },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Common" });
  return <html lang={locale} className={`${sans.variable} ${mono.variable} ${interfaceMono.variable} ${display.variable} ${tech.variable}`}><body>
    <NextIntlClientProvider>
      <a className="skip-link" href="#main">{t("skip")}</a><Suspense fallback={null}><VotingBannerServer /></Suspense><Nav /><main id="main">{children}</main><Footer />
    </NextIntlClientProvider>
  </body></html>;
}

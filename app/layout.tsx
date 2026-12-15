import Nav from "@/components/nav";
import Footer from "@/components/footer";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { absoluteSiteUrl, getSiteOrigin, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";
import "./globals.scss";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteOrigin = getSiteOrigin();
const brandImage = absoluteSiteUrl("/rawr-logo.png");

export const metadata: Metadata = {
  ...(siteOrigin ? { metadataBase: new URL(siteOrigin) } : {}),
  title: {
    default: "RawR Market | Vintage és Y2K ruhavásár Budapesten",
    template: "%s | RawR Market",
  },
  description: SITE_DESCRIPTION,
  robots: { index: Boolean(siteOrigin), follow: Boolean(siteOrigin) },
  openGraph: {
    type: "website",
    locale: "hu_HU",
    siteName: SITE_NAME,
    title: "RawR Market | Vintage és Y2K ruhavásár Budapesten",
    description: SITE_DESCRIPTION,
    ...(brandImage ? { images: [{ url: brandImage, width: 512, height: 512, alt: "RawR Market logó" }] } : {}),
  },
  twitter: {
    card: "summary",
    title: "RawR Market | Vintage és Y2K ruhavásár Budapesten",
    description: SITE_DESCRIPTION,
    ...(brandImage ? { images: [brandImage] } : {}),
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="hu" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <a className="skip-link" href="#main">Ugrás a tartalomra</a>
        <Nav />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}

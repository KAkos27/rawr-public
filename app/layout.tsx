import Nav from "@/components/nav";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.scss";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RawR Market",
  description: "RawR Market események és közösség.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="hu" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <a className="skip-link" href="#main">Ugrás a tartalomra</a>
        <Nav />
        <main id="main">{children}</main>
        <footer className="site-footer">
          <div className="container site-footer__inner">
            <div>
              <span className="site-footer__name">RawR Market<span>.</span></span>
              <p>Találkozzunk a következő eseményen.</p>
            </div>
            <Link href="/events">Események <span aria-hidden="true">↗</span></Link>
          </div>
        </footer>
      </body>
    </html>
  );
}

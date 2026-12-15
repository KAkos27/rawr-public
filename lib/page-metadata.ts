import type { Metadata } from "next";
import { absoluteSiteUrl, SITE_NAME } from "@/lib/site";

export function contentPageMetadata(title: string, description: string, path: string): Metadata {
  const canonical = absoluteSiteUrl(path);
  const brandImage = absoluteSiteUrl("/rawr-logo.png");
  const fullTitle = `${title} | ${SITE_NAME}`;

  return {
    title,
    description,
    ...(canonical ? { alternates: { canonical } } : {}),
    openGraph: {
      type: "website",
      locale: "hu_HU",
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      ...(canonical ? { url: canonical } : {}),
      ...(brandImage ? { images: [{ url: brandImage, width: 512, height: 512, alt: "RawR Market logó" }] } : {}),
    },
    twitter: {
      card: "summary",
      title: fullTitle,
      description,
      ...(brandImage ? { images: [brandImage] } : {}),
    },
  };
}

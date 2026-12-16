import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["hu", "en"],
  defaultLocale: "hu",
  localeDetection: false,
  localeCookie: false,
  alternateLinks: false,
  pathnames: {
    "/": "/",
    "/events": { hu: "/esemenyek", en: "/events" },
    "/events/[id]": { hu: "/esemenyek/[id]", en: "/events/[id]" },
    "/events/[id]/vote/[competitorId]": { hu: "/esemenyek/[id]/szavazas/[competitorId]", en: "/events/[id]/vote/[competitorId]" },
    "/faq": { hu: "/gyik", en: "/faq" },
    "/contact": { hu: "/kapcsolat", en: "/contact" },
    "/legal-information": { hu: "/jogi-informaciok", en: "/legal-information" },
  },
});

export type AppLocale = (typeof routing.locales)[number];

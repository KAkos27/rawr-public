import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getEvent, getEvents } from "@/lib/backend";
import { absoluteSiteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Never bake an Odoo response into the build or serve old published IDs.
  await connection();
  const home = absoluteSiteUrl("/hu");
  if (!home) return [];

  const entries: MetadataRoute.Sitemap = [
    ...[["/hu", "/en"], ["/hu/gyik", "/en/faq"], ["/hu/kapcsolat", "/en/contact"]].flatMap(([hu, en]) => [
      { url: absoluteSiteUrl(hu)!, alternates: { languages: { hu: absoluteSiteUrl(hu)!, en: absoluteSiteUrl(en)! } } },
      { url: absoluteSiteUrl(en)!, alternates: { languages: { hu: absoluteSiteUrl(hu)!, en: absoluteSiteUrl(en)! } } },
    ]),
  ];
  try {
    const events = await getEvents();
    const huEvents = absoluteSiteUrl("/hu/esemenyek")!;
    const enEvents = absoluteSiteUrl("/en/events")!;
    entries.push({ url: huEvents, alternates: { languages: { hu: huEvents, en: enEvents } } }, { url: enEvents, alternates: { languages: { hu: huEvents, en: enEvents } } });
    // The detail endpoint is the source of truth for publication and renderability.
    // Bound concurrency so generating a sitemap cannot flood Odoo.
    const ids = [...new Set(events.map((event) => event.id))];
    for (let offset = 0; offset < ids.length; offset += 8) {
      const results = await Promise.allSettled(
        ids.slice(offset, offset + 8).map((id) => getEvent(String(id))),
      );
      for (const result of results) {
        if (result.status === "fulfilled" && result.value) {
          const hu = absoluteSiteUrl(`/hu/esemenyek/${result.value.id}`)!;
          const en = absoluteSiteUrl(`/en/events/${result.value.id}`)!;
          if (result.value.available_languages.includes("hu") && result.value.available_languages.includes("en")) {
            const alternates = { languages: { hu, en } };
            entries.push({ url: hu, alternates }, { url: en, alternates });
          } else if (result.value.available_languages.includes("hu")) {
            entries.push({ url: hu });
          } else if (result.value.available_languages.includes("en")) {
            entries.push({ url: en });
          }
        } else if (result.status === "rejected") {
          console.error("Sitemap: egy esemény részletei nem érhetők el.");
        }
      }
    }
  } catch {
    // The homepage remains valid; don't claim event pages are available.
    console.error("Sitemap: az Odoo események jelenleg nem érhetők el.");
  }
  return entries;
}

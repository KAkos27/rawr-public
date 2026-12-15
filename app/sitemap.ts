import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getEvent, getEvents } from "@/lib/backend";
import { absoluteSiteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Never bake an Odoo response into the build or serve old published IDs.
  await connection();
  const home = absoluteSiteUrl("/");
  if (!home) return [];

  const entries: MetadataRoute.Sitemap = [
    { url: home },
    { url: absoluteSiteUrl("/gyik")! },
    { url: absoluteSiteUrl("/kapcsolat")! },
  ];
  try {
    const events = await getEvents();
    entries.push({ url: absoluteSiteUrl("/events")! });
    // The detail endpoint is the source of truth for publication and renderability.
    // Bound concurrency so generating a sitemap cannot flood Odoo.
    const ids = [...new Set(events.map((event) => event.id))];
    for (let offset = 0; offset < ids.length; offset += 8) {
      const results = await Promise.allSettled(
        ids.slice(offset, offset + 8).map((id) => getEvent(String(id))),
      );
      for (const result of results) {
        if (result.status === "fulfilled" && result.value) {
          entries.push({ url: absoluteSiteUrl(`/events/${result.value.id}`)! });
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

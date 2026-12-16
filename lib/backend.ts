import { cache } from "react";
import { eventDate, imageUrl, type Event } from "@/lib/events";
import type { AppLocale } from "@/i18n/routing";

const BACKEND_TIMEOUT_MS = 8000;

export function backendUrl(path: string): URL {
  const base = process.env.BACKEND_URL;
  if (!base) throw new Error("A BACKEND_URL nincs beállítva.");
  const url = new URL(base);
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) {
    throw new Error("Érvénytelen BACKEND_URL.");
  }
  return new URL(path, url.origin);
}

export function isEventId(id: string): boolean {
  return /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id));
}

function parseEvent(value: unknown, locale: AppLocale): Event {
  if (!value || typeof value !== "object") throw new Error("Érvénytelen eseményadat.");
  const event = value as Record<string, unknown>;
  if (
    typeof event.id !== "number" || !Number.isSafeInteger(event.id) || event.id < 1 ||
    typeof event.name !== "string" || !event.name.trim() ||
    !(event.location === undefined || typeof event.location === "string") ||
    typeof event.event_start !== "string" || !Number.isFinite(eventDate(event.event_start).getTime()) ||
    typeof event.event_end !== "string" || !Number.isFinite(eventDate(event.event_end).getTime()) ||
    !(event.description === null || typeof event.description === "string") ||
    !(event.is_voting_open === undefined || typeof event.is_voting_open === "boolean") ||
    typeof event.poster_url !== "string" ||
    event.poster_url !== `/web/image/rawr.event/${event.id}/poster` ||
    !Array.isArray(event.promo_images) || !Array.isArray(event.event_images) ||
    !Array.isArray(event.competitors)
  ) throw new Error("Hiányos eseményadat.");

  for (const path of [...event.promo_images, ...event.event_images]) {
    if (typeof path !== "string") throw new Error("Érvénytelen eseménykép.");
    imageUrl(path);
  }
  for (const item of event.competitors) {
    if (!item || typeof item !== "object") throw new Error("Érvénytelen versenyzőadat.");
    const competitor = item as Record<string, unknown>;
    if (
      typeof competitor.id !== "number" || !Number.isSafeInteger(competitor.id) || competitor.id < 1 ||
      typeof competitor.name !== "string" || !Array.isArray(competitor.images)
    ) throw new Error("Hiányos versenyzőadat.");
    for (const path of competitor.images) {
      if (typeof path !== "string") throw new Error("Érvénytelen versenyzőkép.");
      imageUrl(path);
    }
  }
  const contentLanguage = event.content_language;
  const availableLanguages = event.available_languages;
  if (contentLanguage === undefined && availableLanguages === undefined) {
    // Older Odoo versions always return the original Hungarian content.
    return { ...event, content_language: "hu", name_language: "hu", description_language: "hu", available_languages: ["hu"] } as unknown as Event;
  }
  const nameLanguage = event.name_language ?? contentLanguage;
  const descriptionLanguage = event.description_language ?? contentLanguage;
  if ((contentLanguage !== "hu" && contentLanguage !== "en" && contentLanguage !== "mixed") ||
      (nameLanguage !== "hu" && nameLanguage !== "en") || (descriptionLanguage !== "hu" && descriptionLanguage !== "en") ||
      !Array.isArray(availableLanguages) ||
      (availableLanguages.includes(locale) && contentLanguage !== locale) ||
      availableLanguages.some(language => language !== "hu" && language !== "en")) {
    throw new Error("Érvénytelen eseménynyelv.");
  }
  return { ...event, name_language: nameLanguage, description_language: descriptionLanguage } as unknown as Event;
}

async function fetchBackend(path: string): Promise<Response> {
  return fetch(backendUrl(path), {
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(BACKEND_TIMEOUT_MS),
    headers: { Accept: "application/json" },
  });
}

export async function getEvents(locale: AppLocale = "hu"): Promise<Event[]> {
  const response = await fetchBackend(`/api/events?lang=${locale}`);
  if (!response.ok) throw new Error(`Az eseménylista nem érhető el (${response.status}).`);
  const data: unknown = await response.json();
  if (!Array.isArray(data)) throw new Error("Érvénytelen eseménylista.");
  return data.map(item => parseEvent(item, locale));
}

// React cache only deduplicates calls within one server render, not across requests.
export const getEvent = cache(async (id: string, locale: AppLocale = "hu"): Promise<Event | null> => {
  if (!isEventId(id)) return null;
  const response = await fetchBackend(`/api/events/${id}?lang=${locale}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Az esemény nem érhető el (${response.status}).`);
  const event = parseEvent(await response.json(), locale);
  if (String(event.id) !== id) throw new Error("Az eseményazonosító nem egyezik.");
  return event;
});

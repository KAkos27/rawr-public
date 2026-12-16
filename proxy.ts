import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { getEvent, getEvents, isEventId } from "@/lib/backend";
import { routing } from "@/i18n/routing";

const intl = createMiddleware(routing);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const legacy: Record<string, string> = {
    "/": "/hu", "/events": "/hu/esemenyek", "/gyik": "/hu/gyik",
    "/kapcsolat": "/hu/kapcsolat", "/jogi-informaciok": "/hu/jogi-informaciok",
  };
  let destination = legacy[pathname];
  const oldEvent = /^\/events\/([^/]+)(?:\/vote\/([^/]+))?$/.exec(pathname);
  if (oldEvent) destination = `/hu/esemenyek/${oldEvent[1]}${oldEvent[2] ? `/szavazas/${oldEvent[2]}` : ""}`;
  if (destination) {
    const url = request.nextUrl.clone();
    url.pathname = destination;
    return NextResponse.redirect(url, 308);
  }

  const eventPath = /^\/(hu\/esemenyek|en\/events)(?:\/([^/]+)(?:\/(?:szavazas|vote)\/([^/]+))?)?$/.exec(pathname);
  if (eventPath) {
    const en = eventPath[1].startsWith("en/");
    try {
      if (!eventPath[2]) await getEvents(en ? "en" : "hu");
      else {
        if (!isEventId(eventPath[2])) return errorPage(404, en);
        const event = await getEvent(eventPath[2], en ? "en" : "hu");
        if (!event || (eventPath[3] && (!isEventId(eventPath[3]) || !event.competitors.some(c => c.id === Number(eventPath[3]))))) return errorPage(404, en);
      }
    } catch { return errorPage(503, en); }
  }
  return intl(request);
}

function errorPage(status: 404 | 503, en: boolean) {
  const title = en ? (status === 404 ? "Event not found" : "Event temporarily unavailable") : (status === 404 ? "Az esemény nem található" : "Az esemény átmenetileg nem érhető el");
  const detail = en ? (status === 404 ? "The event does not exist or is no longer public." : "Please try again later.") : (status === 404 ? "Az esemény nem létezik vagy már nem nyilvános." : "Kérjük, próbáld meg újra később.");
  return new NextResponse(`<!doctype html><html lang="${en ? "en" : "hu"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${title} | RawR Market</title><style>body{font-family:system-ui,sans-serif;background:#11110f;color:#f3f0e8;margin:0;padding:clamp(2rem,8vw,7rem)}a{color:#d3ef59}h1{font-size:clamp(2rem,5vw,4rem)}</style></head><body><main><h1>${title}</h1><p>${detail}</p><p><a href="${en ? "/en/events" : "/hu/esemenyek"}">${en ? "Back to events" : "Vissza az eseményekhez"}</a></p></main></body></html>`, {
    status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex", ...(status === 503 ? { "Retry-After": "60" } : {}) },
  });
}

export const config = { matcher: ["/((?!api|media|_next|_vercel|.*\\..*).*)"] };

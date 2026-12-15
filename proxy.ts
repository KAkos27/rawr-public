import { NextResponse, type NextRequest } from "next/server";
import { getEvent, getEvents, isEventId } from "@/lib/backend";

// Cache Components can stream a 200 shell before notFound() runs. Check public
// event existence before rendering so missing/unpublished URLs really are 404.
export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/events") {
    try {
      await getEvents();
      return NextResponse.next();
    } catch {
      return errorPage(503);
    }
  }
  const parts = request.nextUrl.pathname.split("/");
  const id = parts[2];
  if (!isEventId(id)) return errorPage(404);

  try {
    const event = await getEvent(id);
    if (!event) return errorPage(404);
    if (parts[3] === "vote") {
      const competitorId = parts[4];
      if (!isEventId(competitorId) || !event.competitors.some((competitor) => competitor.id === Number(competitorId))) {
        return errorPage(404);
      }
    }
  } catch {
    return errorPage(503);
  }
  return NextResponse.next();
}

function errorPage(status: 404 | 503) {
  const title = status === 404 ? "Az esemény nem található" : "Az esemény átmenetileg nem érhető el";
  const detail = status === 404
    ? "Az esemény nem létezik vagy már nem nyilvános."
    : "Kérjük, próbáld meg újra később.";
  return new NextResponse(
    `<!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${title} | RawR Market</title><style>body{font-family:system-ui,sans-serif;background:#11110f;color:#f3f0e8;margin:0;padding:clamp(2rem,8vw,7rem)}a{color:#d3ef59}h1{font-size:clamp(2rem,5vw,4rem)}</style></head><body><main><h1>${title}</h1><p>${detail}</p><p><a href="/events">Vissza az eseményekhez</a></p></main></body></html>`,
    {
      status,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex",
        ...(status === 503 ? { "Retry-After": "60" } : {}),
      },
    },
  );
}

export const config = { matcher: ["/events", "/events/:id", "/events/:id/vote/:competitorId"] };

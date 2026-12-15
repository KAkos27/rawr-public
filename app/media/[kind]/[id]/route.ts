import { backendUrl, isEventId } from "@/lib/backend";
import { getSiteOrigin } from "@/lib/site";

const IMAGE_PATHS: Record<string, (id: string) => string> = {
  poster: (id) => `/web/image/rawr.event/${id}/poster`,
  promo: (id) => `/web/image/rawr.event.promo.image/${id}/image`,
  gallery: (id) => `/web/image/rawr.event.image/${id}/image`,
  competitor: (id) => `/web/image/event.competitor.image/${id}/image`,
};

const NO_STORE = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ kind: string; id: string }> },
) {
  const { kind, id } = await params;
  if (!Object.hasOwn(IMAGE_PATHS, kind) || !isEventId(id)) {
    return new Response(null, { status: 404, headers: NO_STORE });
  }

  try {
    const url = backendUrl(IMAGE_PATHS[kind](id));
    // Odoo otherwise substitutes a placeholder for missing or inaccessible images.
    url.searchParams.set("download", "true");
    const response = await fetch(url, {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    });
    if (response.status === 404 || response.status === 403) {
      return new Response(null, { status: 404, headers: NO_STORE });
    }
    if (!response.ok || !response.body) {
      return new Response(null, { status: 502, headers: NO_STORE });
    }
    const contentType = response.headers.get("content-type")?.split(";")[0].toLowerCase();
    if (!contentType || !["image/png", "image/jpeg", "image/webp", "image/gif", "image/avif"].includes(contentType)) {
      return new Response(null, { status: 502, headers: NO_STORE });
    }
    const contentLength = response.headers.get("content-length");
    if (contentLength && Number(contentLength) > 20 * 1024 * 1024) {
      return new Response(null, { status: 502, headers: NO_STORE });
    }
    return new Response(response.body, {
      headers: {
        ...NO_STORE,
        "Content-Type": contentType,
        ...(!getSiteOrigin() ? { "X-Robots-Tag": "noindex" } : {}),
      },
    });
  } catch {
    return new Response(null, { status: 503, headers: NO_STORE });
  }
}

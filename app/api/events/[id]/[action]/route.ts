import { backendUrl, isEventId } from "@/lib/backend";

const HEADERS = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
const MAX_BODY_BYTES = 4096;
const ERROR_CODES = new Set([
  "INVALID_REQUEST",
  "INVALID_EMAIL",
  "INVALID_CODE_FORMAT",
  "VOTING_UNAVAILABLE",
  "CODE_ALREADY_REQUESTED",
  "INVALID_CODE",
  "VOTE_BUSY",
  "ALREADY_VOTED",
  "TOO_MANY_ATTEMPTS",
  "CODE_EXPIRED",
  "INVALID_COMPETITOR",
]);

function errorResponse(errorCode: string, status: number) {
  return Response.json({ error_code: errorCode }, { status, headers: HEADERS });
}

async function readJson(request: Request): Promise<unknown> {
  if (!request.body) return null;
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BODY_BYTES) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  try {
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string; action: string }> },
) {
  const { id, action } = await params;
  if (!isEventId(id) || (action !== "vote-code" && action !== "vote")) {
    return errorResponse("INVALID_REQUEST", 404);
  }
  if (
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  ) {
    return errorResponse("INVALID_REQUEST", 400);
  }

  const data = await readJson(request);
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return errorResponse("INVALID_REQUEST", 400);
  }
  const input = data as Record<string, unknown>;
  if (
    typeof input.email !== "string" ||
    input.email.length > 254 ||
    !input.email.trim()
  ) {
    return errorResponse("INVALID_EMAIL", 400);
  }
  const email = input.email.trim();
  let body: Record<string, string | number> = { email };
  if (action === "vote") {
    if (
      typeof input.code !== "string" ||
      !/^[0-9]{6}$/.test(input.code) ||
      typeof input.competitor_id !== "number" ||
      !Number.isSafeInteger(input.competitor_id) ||
      input.competitor_id < 1
    )
      return errorResponse("INVALID_REQUEST", 400);
    body = { email, code: input.code, competitor_id: input.competitor_id };
  }

  try {
    const upstream = await fetch(backendUrl(`/api/events/${id}/${action}`), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(30000),
    });
    const response: unknown = await upstream.json().catch(() => null);
    if (
      upstream.ok &&
      response &&
      typeof response === "object" &&
      typeof (response as Record<string, unknown>).message === "string"
    ) {
      return Response.json({ ok: true }, { headers: HEADERS });
    }
    if (upstream.status >= 400 && upstream.status < 500) {
      const errorCode =
        response && typeof response === "object"
          ? (response as Record<string, unknown>).error_code
          : undefined;
      if (typeof errorCode === "string" && ERROR_CODES.has(errorCode)) {
        return errorResponse(errorCode, upstream.status);
      }
      // Older Odoo versions used a generic 409 only for duplicate code requests.
      if (action === "vote-code" && upstream.status === 409) {
        return errorResponse("CODE_ALREADY_REQUESTED", 409);
      }
      if (upstream.status === 404)
        return errorResponse("VOTING_UNAVAILABLE", 404);
      return errorResponse("REQUEST_FAILED", upstream.status);
    }
    return errorResponse("OUTCOME_UNKNOWN", 502);
  } catch {
    // Odoo may have completed the action even if the response was lost.
    return errorResponse("OUTCOME_UNKNOWN", 502);
  }
}

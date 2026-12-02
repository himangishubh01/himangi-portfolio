import { NextResponse } from "next/server";
import { sendContactEmail } from "@/lib/email";
import { isRateLimited } from "@/lib/rate-limit";
import { validateContact } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Humans need more than this to fill the form; bots usually post instantly. */
const MIN_FILL_MS = 3000;
const MAX_BODY_BYTES = 20_000;

const fail = (status: number, error: string, extra?: Record<string, unknown>) =>
  NextResponse.json({ ok: false, error, ...extra }, { status });

export async function POST(request: Request) {
  // 1. Same-origin only (blocks other websites from using this endpoint from a browser).
  const origin = request.headers.get("origin");
  if (origin) {
    const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
    let originHost = "";
    try {
      originHost = new URL(origin).host;
    } catch {
      /* invalid origin header */
    }
    if (!host || originHost !== host) return fail(403, "Forbidden.");
  }

  // 2. Size guard + JSON parsing.
  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > MAX_BODY_BYTES) return fail(413, "Message is too large.");

  let body: Record<string, unknown>;
  try {
    // The Content-Length header can be omitted (e.g. chunked uploads), so enforce the limit on the real body.
    const raw = await request.text();
    if (Buffer.byteLength(raw, "utf8") > MAX_BODY_BYTES) return fail(413, "Message is too large.");
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) throw new Error("bad shape");
    body = parsed as Record<string, unknown>;
  } catch {
    return fail(400, "Invalid request.");
  }

  // 3. Spam protection: honeypot field + minimum fill time.
  //    Bots get a fake "success" so they don't learn what tripped the filter.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return NextResponse.json({ ok: true });
  }
  const startedAt = Number(body.startedAt);
  if (!Number.isFinite(startedAt)) return fail(400, "Invalid request.");
  if (Date.now() - startedAt < MIN_FILL_MS) return NextResponse.json({ ok: true });

  // 4. Server-side validation (never trust the browser).
  const { valid, errors, values } = validateContact(body);
  if (!valid) return fail(422, "Please correct the highlighted fields.", { fieldErrors: errors });

  // 5. Best-effort rate limiting per IP. Runs after validation so typo-fixing retries don't use up the quota.
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(ip)) return fail(429, "Too many messages. Please try again in a few minutes.");

  // 6. Deliver.
  const result = await sendContactEmail(values);
  if (result.ok) return NextResponse.json({ ok: true });

  if (result.reason === "not_configured") {
    return fail(503, "The contact form isn't set up yet. Please email me directly instead.");
  }
  return fail(502, "Sorry, your message could not be sent right now. Please try again or email me directly.");
}

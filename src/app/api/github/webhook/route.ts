import { createHmac, timingSafeEqual } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { GITHUB_CACHE_TAG } from "@/lib/github";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GitHub events that can change what the portfolio shows. */
const RELEVANT_EVENTS = new Set([
  "push",
  "create",
  "delete",
  "repository",
  "public",
  "release",
  "star",
  "watch",
  "fork",
]);

/** Constant-time check of GitHub's `X-Hub-Signature-256` header (HMAC-SHA256 of the raw body). */
function isValidSignature(rawBody: string, signature: string | null, secret: string): boolean {
  if (!signature || !signature.startsWith("sha256=")) return false;
  const expected = Buffer.from(`sha256=${createHmac("sha256", secret).update(rawBody).digest("hex")}`);
  const received = Buffer.from(signature);
  return expected.length === received.length && timingSafeEqual(expected, received);
}

export async function POST(request: Request) {
  const secret = process.env.GITHUB_WEBHOOK_SECRET?.trim();
  if (!secret) {
    // Webhooks are optional. Without a secret we refuse everything (never accept unsigned requests).
    return NextResponse.json({ ok: false, error: "Webhook is not configured." }, { status: 503 });
  }

  // The signature must be computed over the exact raw body, so read it as text first.
  const rawBody = await request.text();
  if (!isValidSignature(rawBody, request.headers.get("x-hub-signature-256"), secret)) {
    return NextResponse.json({ ok: false, error: "Invalid signature." }, { status: 401 });
  }

  const event = request.headers.get("x-github-event") ?? "";

  if (event === "ping") return NextResponse.json({ ok: true, message: "pong" });

  if (!RELEVANT_EVENTS.has(event)) {
    return NextResponse.json({ ok: true, ignored: event });
  }

  // Drop cached GitHub API responses, then regenerate the page on the next request.
  revalidateTag(GITHUB_CACHE_TAG);
  revalidatePath("/");

  return NextResponse.json({ ok: true, revalidated: true, event });
}

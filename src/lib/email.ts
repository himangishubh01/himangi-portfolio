/**
 * Server-only email delivery through Resend's REST API.
 * Uses plain `fetch` (no extra dependency). The API key is read from
 * `process.env` on the server and never reaches the browser.
 */
import { profile } from "@/config/profile";
import type { ContactFields } from "@/lib/validation";

export type SendResult =
  | { ok: true }
  | { ok: false; reason: "not_configured" | "provider_error" | "network" };

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/** Remove CR/LF so user input can never inject extra email headers. */
const singleLine = (value: string) => value.replace(/[\r\n]+/g, " ").trim();

export async function sendContactEmail(fields: ContactFields): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return { ok: false, reason: "not_configured" };

  const to = process.env.CONTACT_TO_EMAIL?.trim() || profile.email;
  const from = process.env.CONTACT_FROM_EMAIL?.trim() || "Portfolio Contact <onboarding@resend.dev>";

  const subject = `[Portfolio] ${singleLine(fields.subject)}`;
  const text = `New message from your portfolio contact form\n\nName: ${singleLine(fields.name)}\nEmail: ${singleLine(
    fields.email,
  )}\nSubject: ${singleLine(fields.subject)}\n\n${fields.message}\n`;

  const html = `
    <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:600px;margin:auto;color:#111827">
      <h2 style="margin:0 0 16px">New portfolio message</h2>
      <table style="border-collapse:collapse;width:100%;font-size:14px">
        <tr><td style="padding:6px 0;color:#6b7280;width:80px">Name</td><td>${escapeHtml(singleLine(fields.name))}</td></tr>
        <tr><td style="padding:6px 0;color:#6b7280">Email</td><td><a href="mailto:${escapeHtml(
          singleLine(fields.email),
        )}">${escapeHtml(singleLine(fields.email))}</a></td></tr>
        <tr><td style="padding:6px 0;color:#6b7280">Subject</td><td>${escapeHtml(singleLine(fields.subject))}</td></tr>
      </table>
      <hr style="border:none;border-top:1px solid #e5e7eb;margin:16px 0" />
      <p style="white-space:pre-wrap;line-height:1.6;font-size:15px">${escapeHtml(fields.message)}</p>
    </div>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: singleLine(fields.email),
        subject,
        text,
        html,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });

    if (!res.ok) {
      // Log provider detail on the server only; never forward it to the visitor.
      const detail = await res.text().catch(() => "");
      console.error(`[contact] Resend responded ${res.status}: ${detail.slice(0, 300)}`);
      return { ok: false, reason: "provider_error" };
    }
    return { ok: true };
  } catch (error) {
    console.error("[contact] Failed to reach Resend:", error);
    return { ok: false, reason: "network" };
  }
}

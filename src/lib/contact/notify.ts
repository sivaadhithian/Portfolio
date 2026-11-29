import "server-only";
import type { ContactFields } from "./validate";

const DEFAULT_FROM = "Portfolio <onboarding@resend.dev>";
const TIMEOUT_MS = 8_000;

/** Line breaks and control characters out, so a visitor can never add email headers. */
const oneLine = (v: string) => v.replace(/[\u0000-\u001F\u007F\u2028\u2029]+/g, " ").trim();

const escapeHtml = (v: string) =>
  v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/**
 * Emails a saved contact message to you with Resend (https://resend.com). Never throws and never changes
 * the form's result: if the variables are missing or sending fails, it only logs the failure
 * (status or error name, never the visitor's message).
 *
 * Server-only env vars: RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL (optional).
 */
export async function sendNotification(msg: ContactFields): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = process.env.CONTACT_TO_EMAIL?.trim();
  if (!apiKey || !to) return; // not switched on: silently skip
  const from = oneLine(process.env.CONTACT_FROM_EMAIL ?? "") || DEFAULT_FROM;

  const name = oneLine(msg.name);
  const email = oneLine(msg.email);
  const subject = oneLine(msg.subject);

  const text = `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\n${msg.message}`;
  const html =
    `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.5">` +
    `<p><strong>Name:</strong> ${escapeHtml(name)}<br>` +
    `<strong>Email:</strong> ${escapeHtml(email)}<br>` +
    `<strong>Subject:</strong> ${escapeHtml(subject)}</p>` +
    `<p style="white-space:pre-wrap">${escapeHtml(msg.message)}</p></div>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: `New portfolio message: ${subject}`,
        text,
        html,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    if (!res.ok) console.error("[contact] email notification failed, status:", res.status);
  } catch (e) {
    console.error("[contact] email notification failed:", e instanceof Error ? e.name : "unknown");
  }
}

import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { deliver } from "@/lib/contact/deliver";
import { allowRequest } from "@/lib/contact/rate-limit";
import { validateContact } from "@/lib/contact/validate";

const MAX_BODY_BYTES = 20_000;
const MIN_FILL_MS = 2_500; // a person cannot read and fill a form faster than this

function json(body: Record<string, unknown>, status: number) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function clientKey(req: Request): string {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
  const salt = process.env.CONTACT_HASH_SALT ?? "portfolio-contact";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 40); // only a hash is ever stored
}

export async function POST(req: Request) {
  // Only same-site JSON requests
  if (!(req.headers.get("content-type") ?? "").includes("application/json")) return json({ error: "Unsupported request." }, 415);
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) return json({ error: "Forbidden." }, 403);
    } catch {
      return json({ error: "Forbidden." }, 403);
    }
  }

  const text = await req.text();
  if (text.length > MAX_BODY_BYTES) return json({ error: "Message is too large." }, 413);
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not an object");
    body = parsed as Record<string, unknown>;
  } catch {
    return json({ error: "Invalid request." }, 400);
  }

  // Spam traps: a filled hidden field, or a form "completed" faster than a human could.
  // Bots get a normal-looking success so they learn nothing; nothing is stored.
  const trapped = (typeof body.website === "string" && body.website.trim() !== "") || !(Number(body.elapsedMs) >= MIN_FILL_MS);
  if (trapped) return json({ ok: true }, 200);

  const result = validateContact(body);
  if (!result.ok) return json({ errors: result.errors }, 400);

  const key = clientKey(req);
  if (!(await allowRequest(`contact:${key}`))) {
    return json({ error: "Too many messages. Please try again later." }, 429);
  }

  const delivery = await deliver(result.value, key);
  if (!delivery.ok) {
    return json({ error: delivery.reason === "not_configured" ? "not_configured" : "Could not send your message. Please try again." }, 503);
  }
  return json({ ok: true }, 200);
}

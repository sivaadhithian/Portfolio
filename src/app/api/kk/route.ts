
import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { allowRequest } from "@/lib/contact/rate-limit";
import { askGemini, type Turn } from "@/lib/kk/gemini";
import {
  formatFacts,
  loadFacts,
  selectRelevantFacts,
  type Fact,
} from "@/lib/kk/knowledge";
import { buildSystemPrompt } from "@/lib/kk/prompt";

const MAX_BODY_CHARS = 20_000;
const MAX_MESSAGE = 500;
const MAX_HISTORY = 6;

const PER_VISITOR = {
  limit: 20,
  windowSeconds: 3600,
} as const;

const GLOBAL_DAILY = {
  limit: 300,
  windowSeconds: 86_400,
} as const;

function json(body: Record<string, unknown>, status: number) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function clientKey(req: Request): string {
  const ip =
    (req.headers.get("x-forwarded-for") ?? "")
      .split(",")[0]
      .trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";

  const salt = process.env.CONTACT_HASH_SALT ?? "portfolio-contact";

  return createHash("sha256")
    .update(`${salt}:kk:${ip}`)
    .digest("hex")
    .slice(0, 40);
}

const CONTROL_CHARS =
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

const clean = (v: unknown, max: number) =>
  typeof v === "string"
    ? v.replace(CONTROL_CHARS, "").trim().slice(0, max)
    : "";

/** Gemini needs turns that start with the visitor and alternate. */
function toTurns(history: unknown, message: string): Turn[] {
  const raw: Turn[] = [];

  if (Array.isArray(history)) {
    for (const h of history.slice(-MAX_HISTORY)) {
      if (!h || typeof h !== "object") continue;

      const { role, text } = h as {
        role?: unknown;
        text?: unknown;
      };

      const t = clean(text, 1_200);

      if (!t || (role !== "user" && role !== "kk")) continue;

      raw.push({
        role: role === "kk" ? "model" : "user",
        text: t,
      });
    }
  }

  raw.push({ role: "user", text: message });

  const turns: Turn[] = [];

  for (const t of raw) {
    const last = turns[turns.length - 1];

    if (last && last.role === t.role) {
      last.text += `\n${t.text}`;
    } else {
      turns.push({ ...t });
    }
  }

  while (turns.length && turns[0].role !== "user") {
    turns.shift();
  }

  return turns;
}

export async function POST(req: Request) {
  // Only same-site JSON requests
  if (
    !(req.headers.get("content-type") ?? "").includes("application/json")
  ) {
    return json({ error: "Unsupported request." }, 415);
  }

  const origin = req.headers.get("origin");
  const host = req.headers.get("host");

  if (origin && host) {
    try {
      if (new URL(origin).host !== host) {
        return json({ error: "Forbidden." }, 403);
      }
    } catch {
      return json({ error: "Forbidden." }, 403);
    }
  }

  const text = await req.text();

  if (text.length > MAX_BODY_CHARS) {
    return json({ error: "Message is too large." }, 413);
  }

  let body: Record<string, unknown>;

  try {
    const parsed: unknown = JSON.parse(text);

    if (
      !parsed ||
      typeof parsed !== "object" ||
      Array.isArray(parsed)
    ) {
      throw new Error("not an object");
    }

    body = parsed as Record<string, unknown>;
  } catch {
    return json({ error: "Invalid request." }, 400);
  }

  const message = clean(body.message, MAX_MESSAGE);

  if (!message) {
    return json({ error: "Please type a question." }, 400);
  }

  // Rate limiting
  if (!(await allowRequest(`kk:${clientKey(req)}`, PER_VISITOR))) {
    return json(
      {
        error: "You've asked a lot of questions. Please try again a little later.",
        code: "rate_limited",
      },
      429
    );
  }

  if (!(await allowRequest("kk:global", GLOBAL_DAILY))) {
    return json(
      {
        error: "KK has answered a lot of questions today. Please try again tomorrow, or send Siva a message.",
        code: "busy",
      },
      429
    );
  }

  // Load knowledge base
  let allFacts: Fact[];

  try {
    allFacts = await loadFacts();
  } catch (e) {
    console.error(
      "[kk] could not load facts:",
      e instanceof Error ? e.message : "unknown"
    );

    return json({ error: "not_configured" }, 503);
  }

  if (allFacts.length === 0) {
    return json({ error: "not_configured" }, 503);
  }

  // Retrieve only knowledge relevant to the visitor's question
  const relevantFacts = selectRelevantFacts(allFacts, message);

  const systemPrompt = buildSystemPrompt(
    formatFacts(relevantFacts)
  );

  // Generate answer
  const result = await askGemini(
    systemPrompt,
    toTurns(body.history, message)
  );

  if (result.ok) {
    return json({ reply: result.text }, 200);
  }

  if (result.reason === "not_configured") {
    return json({ error: "not_configured" }, 503);
  }

  if (result.reason === "blocked") {
    return json(
      {
        reply: "I can't help with that one. I can tell you about Siva's projects, skills and what he's learning.",
      },
      200
    );
  }

  return json(
    {
      error: "KK couldn't answer just now. Please try again in a moment.",
    },
    502
  );
}

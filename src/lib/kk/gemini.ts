import "server-only";

export interface Turn {
  role: "user" | "model";
  text: string;
}

export type GeminiResult = { ok: true; text: string } | { ok: false; reason: "not_configured" | "blocked" | "failed" };

const DEFAULT_MODEL = "gemini-3.5-flash-lite"; // override with GEMINI_MODEL if your key uses another model
const TIMEOUT_MS = 20_000;
const MAX_REPLY_CHARS = 1_200;

interface GeminiResponse {
  promptFeedback?: { blockReason?: string };
  candidates?: { finishReason?: string; content?: { parts?: { text?: string }[] } }[];
}

export async function askGemini(system: string, turns: readonly Turn[]): Promise<GeminiResult> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return { ok: false, reason: "not_configured" };
  const model = (process.env.GEMINI_MODEL || DEFAULT_MODEL).trim();
  if (!/^[a-z0-9.\-]+$/i.test(model)) return { ok: false, reason: "not_configured" };
  const base = process.env.GEMINI_API_BASE_URL || "https://generativelanguage.googleapis.com"; // only changed in tests
  try {
    const res = await fetch(`${base}/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: turns.map((t) => ({ role: t.role, parts: [{ text: t.text }] })),
        generationConfig: { temperature: 0.3, maxOutputTokens: 400 },
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    if (!res.ok) {
      console.error("[kk] gemini http status:", res.status); // status only: never log keys, prompts or answers
      return { ok: false, reason: "failed" };
    }
    const data = (await res.json()) as GeminiResponse;
    if (data.promptFeedback?.blockReason) return { ok: false, reason: "blocked" };
    const cand = data.candidates?.[0];
    const text = (cand?.content?.parts ?? []).map((p) => p.text ?? "").join("").trim();
    if (!text) return { ok: false, reason: cand?.finishReason === "SAFETY" ? "blocked" : "failed" };
    const tidy = text
      .replace(/\*\*/g, "") // no bold markers
      .replace(/^[ \t]*[-•*][ \t]*/gm, "* ") // every list line starts with "* "
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    return { ok: true, text: tidy.slice(0, MAX_REPLY_CHARS) };
  } catch (e) {
    console.error("[kk] gemini request failed:", e instanceof Error ? e.name : "unknown");
    return { ok: false, reason: "failed" };
  }
}

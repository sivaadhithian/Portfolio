import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

export interface Fact {
  topic: string;
  content: string;
}

const TTL_MS = 5 * 60 * 1000;
const MAX_FACTS_CHARS = 30_000; // keeps every request small and cheap
let cache: { at: number; facts: Fact[] } | null = null;

/** Active facts from Supabase (table kk_knowledge). Cached per server instance for a few minutes. */
export async function loadFacts(): Promise<Fact[]> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.facts;
  const { data, error } = await createAdminClient()
    .from("kk_knowledge")
    .select("topic,content")
    .eq("is_active", true)
    .order("topic");
  if (error) throw new Error(`kk_knowledge: ${error.code ?? "query failed"}`);
  let used = 0;
  const facts: Fact[] = [];
  for (const row of (data ?? []) as Fact[]) {
    used += row.topic.length + row.content.length + 8;
    if (used > MAX_FACTS_CHARS) break;
    facts.push({ topic: row.topic, content: row.content });
  }
  cache = { at: Date.now(), facts };
  return facts;
}

export function formatFacts(facts: readonly Fact[]): string {
  return facts.map((f) => `## ${f.topic}\n${f.content}`).join("\n\n");
}

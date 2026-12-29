
import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

export interface Fact {
  topic: string;
  content: string;
}

const TTL_MS = 5 * 60 * 1000;
const MAX_FACTS_CHARS = 30_000;
const MAX_SELECTED_FACTS = 12;

let cache: { at: number; facts: Fact[] } | null = null;

export async function loadFacts(): Promise<Fact[]> {
  if (cache && Date.now() - cache.at < TTL_MS) {
    return cache.facts;
  }

  const { data, error } = await createAdminClient()
    .from("kk_knowledge")
    .select("topic, content")
    .eq("is_active", true)
    .order("topic");

  if (error) {
    throw new Error(`Failed to load KK knowledge: ${error.message}`);
  }

  let used = 0;
  const facts: Fact[] = [];

  for (const row of (data ?? []) as Fact[]) {
    const size = row.topic.length + row.content.length + 8;

    if (used + size > MAX_FACTS_CHARS) continue;

    facts.push({
      topic: row.topic,
      content: row.content,
    });

    used += size;
  }

  cache = { at: Date.now(), facts };

  return facts;
}

function tokenize(text: string): string[] {
  const stopWords = new Set([
    "the", "and", "for", "are", "was", "were",
    "what", "who", "how", "why", "does", "did",
    "can", "his", "him", "about", "tell", "me",
    "with", "from", "that", "this", "have", "has",
    "you", "your", "into", "its", "all",
  ]);

  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#.]/g, " ")
    .split(/\s+/)
    .filter(word => word.length > 1 && !stopWords.has(word));
}

export function selectRelevantFacts(
  facts: Fact[],
  question: string
): Fact[] {
  const keywords = tokenize(question);

  if (keywords.length === 0) {
    return facts.slice(0, MAX_SELECTED_FACTS);
  }

  const scored = facts.map((fact, index) => {
    const topic = fact.topic.toLowerCase();
    const content = fact.content.toLowerCase();

    let score = 0;

    for (const keyword of keywords) {
      if (topic.includes(keyword)) score += 5;
      if (content.includes(keyword)) score += 1;
    }

    return { fact, score, index };
  });

  const matched = scored
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, MAX_SELECTED_FACTS)
    .map(item => item.fact);

  // Preserve useful context when keyword matching finds nothing.
  return matched.length > 0
    ? matched
    : facts.slice(0, MAX_SELECTED_FACTS);
}

export function formatFacts(facts: Fact[]): string {
  return facts
    .map(fact => `## ${fact.topic}\n${fact.content}`)
    .join("\n\n");
}

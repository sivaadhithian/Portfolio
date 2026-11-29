// Turns the achievements you typed in src/content/content.ts into what the Experience page uses.
// Your content stays in src/content/content.ts; Supabase is not used for it.
import { ACHIEVEMENTS, type Achievement } from "@/content/content";

const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
const KINDS = ["hackathon", "certificate", "award", "other"];

function fail(a: Achievement, problem: string): never {
  throw new Error(`src/content/content.ts, achievement "${a.title || "(no title)"}": ${problem}`);
}

function validate(a: Achievement) {
  if (!a.title.trim()) fail(a, "title is empty.");
  if (!a.issuer.trim()) fail(a, "issuer is empty.");
  if (!MONTH_RE.test(a.date)) fail(a, `date must look like "2026-03" (year-month), got "${a.date}".`);
  if (a.link && !a.link.startsWith("https://")) fail(a, `link must be empty or start with https:// (got "${a.link}").`);
  if (a.kind !== undefined && !KINDS.includes(a.kind)) fail(a, `kind must be one of: ${KINDS.join(", ")} (got "${a.kind}").`);
}

export interface AchievementItem {
  id: string;
  title: string;
  issuer: string;
  date: string; // "2026-03-01"
  link: string | null;
  kind: Achievement["kind"] | null;
}

/** Newest first. An empty list means the whole section is hidden. */
export function getAchievements(): AchievementItem[] {
  ACHIEVEMENTS.forEach(validate);
  return [...ACHIEVEMENTS]
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .map((a, i) => ({
      id: `achievement-${i}`,
      title: a.title.trim(),
      issuer: a.issuer.trim(),
      date: `${a.date}-01`,
      link: a.link?.trim() || null,
      kind: a.kind ?? null,
    }));
}

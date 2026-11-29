// Turns the text you typed in src/content/content.ts into what the Experience page uses.
// Your content stays in src/content/content.ts; Supabase is not used for it.
import { EXPERIENCE, type ExperienceContent } from "@/content/content";
import type { Experience } from "@/types/portfolio";

const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

function fail(e: ExperienceContent, problem: string): never {
  throw new Error(`src/content/content.ts, experience "${e.role || "(no role)"} at ${e.organization || "(no organization)"}": ${problem}`);
}

function validate(e: ExperienceContent) {
  if (!e.role.trim()) fail(e, "role is empty.");
  if (!e.organization.trim()) fail(e, "organization is empty.");
  if (!MONTH_RE.test(e.start)) fail(e, `start must look like "2025-06" (year-month), got "${e.start}".`);
  if (e.end && !MONTH_RE.test(e.end)) fail(e, `end must be empty (still ongoing) or look like "2025-08", got "${e.end}".`);
  if (e.end && e.end < e.start) fail(e, `end (${e.end}) is before start (${e.start}).`);
}

export function getExperience(): Experience[] {
  EXPERIENCE.forEach(validate);
  return [...EXPERIENCE]
    .sort((a, b) => (a.start < b.start ? 1 : a.start > b.start ? -1 : 0)) // newest first
    .map((e, i) => ({
      id: `experience-${i}`,
      role: e.role.trim(),
      organization: e.organization.trim(),
      location: e.location.trim() || null,
      start_date: `${e.start}-01`,
      end_date: e.end ? `${e.end}-01` : null,
      is_current: !e.end,
      responsibilities: e.responsibilities.map((r) => r.trim()).filter(Boolean),
      sort_order: i,
    }));
}

/** "2025-06-01" -> "Jun 2025". Fixed locale and UTC, so the output never varies by visitor. */
export function formatMonth(isoDate: string): string {
  const [y, m] = isoDate.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, 1)));
}

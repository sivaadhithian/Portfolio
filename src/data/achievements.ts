// Turns ACHIEVEMENTS in src/content/content.ts into what the Experience page and the
// achievement detail pages use. Server only (it checks that picture files exist).
import fs from "node:fs";
import path from "node:path";
import { ACHIEVEMENTS, type Achievement } from "@/content/content";

const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function fail(a: Achievement, problem: string): never {
  throw new Error(`src/content/content.ts, achievement "${a.title || "(no title)"}": ${problem}`);
}

function validate(a: Achievement, all: readonly Achievement[]) {
  if (!SLUG_RE.test(a.slug)) fail(a, `slug must be lowercase letters, numbers and hyphens (e.g. "my-certificate"), got "${a.slug}".`);
  if (all.filter((x) => x.slug === a.slug).length > 1) fail(a, `slug "${a.slug}" is used more than once.`);
  if (!a.title.trim()) fail(a, "title is empty.");
  if (!a.issuer.trim()) fail(a, "issuer is empty.");
  if (!MONTH_RE.test(a.date)) fail(a, `date must look like "2026-03" (year-month), got "${a.date}".`);
  if (a.link && !/^https:\/\//.test(a.link)) fail(a, `link must be empty or start with https://, got "${a.link}".`);
  for (const img of a.images ?? []) {
    if (!img.alt.trim()) fail(a, `picture "${img.src}" needs a short alt description.`);
    // Exact capital letters matter: the live server runs Linux.
    const file = path.join(/* turbopackIgnore: true */ process.cwd(), "public", img.src);
    const dir = path.dirname(file);
    if (!img.src.startsWith("/") || !fs.existsSync(dir) || !fs.readdirSync(dir).includes(path.basename(file))) {
      fail(a, `picture "${img.src}" was not found in public/ (check the capital letters).`);
    }
  }
}

export interface AchievementItem {
  id: string;
  slug: string;
  title: string;
  issuer: string;
  date: string; // "2026-03-01", same shape formatMonth expects
  summary: string | null;
  description: string[];
  images: { url: string; alt: string }[];
  link: string | null;
  kind: Achievement["kind"] | null;
}

export function getAchievements(): AchievementItem[] {
  ACHIEVEMENTS.forEach((a) => validate(a, ACHIEVEMENTS));
  return [...ACHIEVEMENTS]
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)) // newest first
    .map((a, i) => ({
      id: `achievement-${i}`,
      slug: a.slug,
      title: a.title.trim(),
      issuer: a.issuer.trim(),
      date: `${a.date}-01`,
      summary: a.summary?.trim() || null,
      description: (a.description ?? []).map((d) => d.trim()).filter(Boolean),
      images: (a.images ?? []).map((img) => ({ url: img.src, alt: img.alt.trim() })),
      link: a.link?.trim() || null,
      kind: a.kind ?? null,
    }));
}

export function getAchievement(slug: string): AchievementItem | undefined {
  return getAchievements().find((a) => a.slug === slug);
}

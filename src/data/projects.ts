// Turns the text you typed in src/content/content.ts into the shapes the pages use.
// Your content stays in src/content/content.ts; Supabase is not used for it.
import "server-only";
import fs from "node:fs";
import path from "node:path";
import { PROJECTS, type ProjectContent } from "@/content/content";
import { CATEGORY_LABELS } from "@/data/categories";
import type { Project, ProjectDetail } from "@/types/portfolio";

const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function fail(p: ProjectContent, problem: string): never {
  throw new Error(`src/content/content.ts, project "${p.title || p.slug || "(no title)"}": ${problem}`);
}

function validate(list: readonly ProjectContent[]) {
  const seen = new Set<string>();
  for (const p of list) {
    if (!p.title.trim()) fail(p, "title is empty.");
    if (!p.summary.trim()) fail(p, "summary is empty.");
    if (!SLUG_RE.test(p.slug)) fail(p, `slug "${p.slug}" must use only lowercase letters, numbers and hyphens (e.g. "my-project").`);
    if (seen.has(p.slug)) fail(p, `slug "${p.slug}" is used by another project. Each slug must be unique.`);
    seen.add(p.slug);
    if (!(p.category in CATEGORY_LABELS)) fail(p, `category "${p.category}" must be one of: ${Object.keys(CATEGORY_LABELS).join(", ")}.`);
    for (const [label, url] of [["githubUrl", p.githubUrl], ["liveUrl", p.liveUrl]] as const) {
      if (url && !url.startsWith("https://")) fail(p, `${label} must be empty or start with https:// (got "${url}").`);
    }
    for (const [label, src] of [["coverImage", p.coverImage], ...p.screenshots.map((s) => ["a screenshot src", s.src] as const)] as const) {
      if (src && !src.startsWith("/") && !src.startsWith("https://")) fail(p, `${label} must be empty, start with "/" (a file in public/) or https:// (got "${src}").`);
    }
    for (const s of p.screenshots) if (s.src && !s.alt.trim()) fail(p, `screenshot "${s.src}" needs a short alt description (for screen readers).`);
  }
}
validate(PROJECTS);

/**
 * Checks that every local image you typed exists inside `public/`, with EXACTLY the same capital
 * letters (Vercel runs on Linux, where "ELP1.png" and "elp1.png" are different files).
 * While you work (`npm run dev`) a missing file only prints a warning; when you build for
 * deployment it stops with a clear message so a broken image never goes live.
 */
function checkImageFiles(list: readonly ProjectContent[]) {
  const problems: string[] = [];
  const publicDir = path.join(/* turbopackIgnore: true */ process.cwd(), "public");
  const paths = (p: ProjectContent) => [p.coverImage, ...p.screenshots.map((s) => s.src)].filter((x) => x.startsWith("/"));
  for (const p of list) {
    for (const src of new Set(paths(p))) {
      let dir = publicDir;
      let problem = "";
      for (const part of src.split("/").filter(Boolean)) {
        const entries = fs.existsSync(/* turbopackIgnore: true */ dir) ? fs.readdirSync(/* turbopackIgnore: true */ dir) : [];
        if (entries.includes(part)) {
          dir = path.join(dir, part);
          continue;
        }
        const near = entries.find((e) => e.toLowerCase() === part.toLowerCase());
        problem = near
          ? `"${src}": capital letters do not match. The file is called "${near}" but you typed "${part}".`
          : `"${src}": no such file. Put it at public${src}.`;
        break;
      }
      if (problem) problems.push(`project "${p.title}", ${problem}`);
    }
  }
  if (!problems.length) return;
  const message = `src/content/content.ts has image problems:\n - ${problems.join("\n - ")}`;
  if (process.env.NODE_ENV === "production") throw new Error(message);
  console.warn(`\n[content] ${message}\n`);
}
checkImageFiles(PROJECTS);

const orNull = (s: string): string | null => (s.trim() ? s.trim() : null);

function toProject(p: ProjectContent, i: number): Project {
  return {
    id: p.slug,
    slug: p.slug,
    title: p.title.trim(),
    summary: p.summary.trim(),
    overview: orNull(p.overview),
    category: p.category,
    domain: orNull(p.domain),
    role: orNull(p.role),
    timeline: orNull(p.timeline),
    team_size: orNull(p.teamSize),
    tags: p.tags,
    tech_stack: p.techStack.length ? p.techStack : p.tags,
    learnings: orNull(p.learned),
    github_url: orNull(p.githubUrl),
    live_url: orNull(p.liveUrl),
    cover_image_url: orNull(p.coverImage),
    sort_order: i + 1,
  };
}

const LIST: readonly ProjectContent[] = PROJECTS;

export function getProjects(): readonly Project[] {
  return LIST.map(toProject);
}

export function getProjectSlugs(): string[] {
  return LIST.map((p) => p.slug);
}

export function getProjectDetailBySlug(slug: string): ProjectDetail | undefined {
  const i = LIST.findIndex((p) => p.slug === slug);
  if (i < 0) return undefined;
  const p = LIST[i];
  return {
    ...toProject(p, i),
    project_features: p.features.map((f, n) => ({
      id: `${p.slug}-feature-${n}`,
      title: f.title,
      description: orNull(f.description),
      icon: f.icon ?? null,
      sort_order: n,
    })),
    project_images: p.screenshots
      .filter((s) => s.src.trim())
      .map((s, n) => ({ id: `${p.slug}-image-${n}`, url: s.src, alt: s.alt, sort_order: n })),
  };
}

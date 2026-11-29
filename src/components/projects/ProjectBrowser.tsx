"use client";

import { useMemo, useState } from "react";
import { RotateCcw, Search, SearchX } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import { CATEGORY_LABELS } from "@/data/categories";
import { cn } from "@/lib/utils";
import type { Project, ProjectCategory } from "@/types/portfolio";
import ProjectCard from "./ProjectCard";

type Filter = "all" | ProjectCategory;

const FILTERS: ReadonlyArray<{ value: Filter; label: string }> = [
  { value: "all", label: "All" },
  ...(Object.keys(CATEGORY_LABELS) as ProjectCategory[]).map((c) => ({ value: c, label: CATEGORY_LABELS[c] })),
];

export default function ProjectBrowser({ projects }: { projects: readonly Project[] }) {
  const [category, setCategory] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  const shown = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return projects.filter(
      (p) =>
        (category === "all" || p.category === category) &&
        (!needle || [p.title, p.summary, ...p.tags].some((s) => s.toLowerCase().includes(needle))),
    );
  }, [projects, category, query]);

  const filtered = category !== "all" || query.trim() !== "";

  const reset = () => {
    setCategory("all");
    setQuery("");
  };

  return (
    <div>
      <div className="flex flex-col gap-4 bp-lg:flex-row bp-lg:items-center bp-lg:justify-between">
        <div role="group" aria-label="Filter projects by category" className="flex flex-wrap gap-3">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={category === f.value}
              onClick={() => setCategory(f.value)}
              className={cn(
                "focus-ring rounded-full border px-5 py-2.5 text-sm transition-colors",
                category === f.value
                  ? "flower-btn border-white bg-white font-medium text-black"
                  : "flower-chip border-white/35 text-foreground/90 hover:bg-white/10",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="relative w-full bp-lg:w-80">
          <label htmlFor="project-search" className="sr-only">
            Search projects
          </label>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-white/70" aria-hidden="true" />
          <input
            id="project-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value.slice(0, 80))}
            placeholder="Search projects..."
            autoComplete="off"
            className="flower-input w-full rounded-full border border-white/35 bg-white/[0.04] py-3 pl-12 pr-4 text-sm font-light outline-none transition-colors placeholder:text-[#9d9fa7] focus:border-white/70"
          />
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {shown.length} {shown.length === 1 ? "project" : "projects"} shown
      </p>

      {filtered && (
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-light text-muted">
          <span aria-hidden="true">
            Showing {shown.length} of {projects.length} {projects.length === 1 ? "project" : "projects"}
          </span>
          <button
            type="button"
            onClick={reset}
            className="flower-btn-outline focus-ring inline-flex items-center gap-2 rounded-full border border-white/40 px-4 py-1.5 text-sm text-foreground hover:bg-white/10"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Reset filters
          </button>
        </div>
      )}

      {shown.length > 0 ? (
        <ul className={cn("grid gap-5 bp-sm:grid-cols-2 bp-xl:grid-cols-4", filtered ? "mt-4" : "mt-8")}>
          {shown.map((p) => (
            <li key={p.id}>
              <ProjectCard project={p} />
            </li>
          ))}
        </ul>
      ) : (
        <GlassCard className={cn("grid", filtered ? "mt-4" : "mt-8", "place-items-center gap-3 px-6 py-16 text-center")}>
          <SearchX className="size-8 text-white/70" aria-hidden="true" />
          <p className="text-lg">No projects match your search.</p>
        </GlassCard>
      )}
    </div>
  );
}

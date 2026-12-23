"use client";

import { useMemo, useState } from "react";
import { Search, SearchX } from "lucide-react";
import SkillGroup from "@/components/skills/SkillGroup";
import GlassCard from "@/components/ui/GlassCard";
import Reveal from "@/components/ui/Reveal";
import type { SkillCategory } from "@/types/portfolio";

/** Search box + the skill groups. Typing narrows every group to the skills that match, and says plainly when a skill isn't listed. */
export default function SkillBrowser({ groups }: { groups: readonly SkillCategory[] }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const { shown, count } = useMemo(() => {
    if (!q) return { shown: groups, count: groups.reduce((n, g) => n + g.skills.length, 0) };
    const result: SkillCategory[] = [];
    let n = 0;
    for (const g of groups) {
      // A category name that matches ("web", "cloud") shows the whole category; otherwise only the skills that match.
      const skills = g.name.toLowerCase().includes(q) ? g.skills : g.skills.filter((s) => s.name.toLowerCase().includes(q));
      if (skills.length > 0) {
        result.push({ ...g, skills });
        n += skills.length;
      }
    }
    return { shown: result, count: n };
  }, [groups, q]);

  return (
    <div>
      <div className="relative w-full bp-sm:max-w-md">
        <label htmlFor="skill-search" className="sr-only">
          Search skills
        </label>
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-white/70" aria-hidden="true" />
        <input
          id="skill-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value.slice(0, 60))}
          placeholder="Search a skill, e.g. React"
          autoComplete="off"
          className="flower-input w-full rounded-full border border-white/35 bg-white/[0.04] py-3 pl-12 pr-4 text-sm font-light outline-none transition-colors placeholder:text-[#9d9fa7] focus:border-white/70"
        />
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {q ? (count > 0 ? `${count} ${count === 1 ? "skill" : "skills"} found` : "No skill found") : ""}
      </p>
      {q && count > 0 && (
        <p aria-hidden="true" className="mt-4 text-sm font-light text-muted">
          {count} {count === 1 ? "skill" : "skills"} found
        </p>
      )}

      {shown.length > 0 ? (
        <div className="mt-10 space-y-10">
          {shown.map((g, i) => (
            <Reveal key={g.id} delay={q ? 0 : 0.1 + i * 0.07}>
              <SkillGroup group={g} />
            </Reveal>
          ))}
        </div>
      ) : (
        <GlassCard className="mt-8 grid place-items-center gap-3 px-6 py-14 text-center">
          <SearchX className="size-8 text-white/70" aria-hidden="true" />
          <p className="text-lg">&ldquo;{query.trim()}&rdquo; isn&rsquo;t in my skills list yet.</p>
          <p className="text-sm font-light text-muted">Try a shorter word, or clear the box to see everything.</p>
        </GlassCard>
      )}
    </div>
  );
}

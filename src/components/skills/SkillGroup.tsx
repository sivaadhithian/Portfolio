import type { SkillCategory } from "@/types/portfolio";

/** One category: title, one-line description, and the skills as plain text chips (no logos, no bars). */
export default function SkillGroup({ group }: { group: SkillCategory }) {
  const titleId = `skills-${group.id}`;
  return (
    <section aria-labelledby={titleId}>
      <h2 id={titleId} className="text-2xl font-semibold">
        {group.name}
      </h2>
      {group.description && <p className="mt-1.5 font-light text-muted">{group.description}</p>}
      <ul className="flower-card mt-4 flex flex-wrap gap-3 rounded-2xl border border-line bg-white/[0.02] p-5 backdrop-blur-sm">
        {group.skills.map((s) => (
          <li key={s.id} className="flower-chip rounded-full border border-white/35 px-6 py-3 text-[15px] font-light">
            {s.name}
          </li>
        ))}
      </ul>
    </section>
  );
}

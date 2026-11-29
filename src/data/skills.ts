// Turns the text you typed in src/content/content.ts into what the Skills page uses.
// Your content stays in src/content/content.ts; Supabase is not used for it.
import { SKILLS } from "@/content/content";
import type { SkillCategory } from "@/types/portfolio";

export function getSkillCategories(): SkillCategory[] {
  return SKILLS.map((group, gi) => {
    if (!group.name.trim()) {
      throw new Error(`src/content/content.ts, skills group #${gi + 1}: name is empty.`);
    }
    const names = [...new Set(group.items.map((i) => i.trim()).filter(Boolean))];
    return {
      id: `skill-group-${gi}`,
      name: group.name.trim(),
      description: group.description.trim() || null,
      sort_order: gi,
      skills: names.map((name, i) => ({ id: `skill-${gi}-${i}`, name, sort_order: i })),
    };
  }).filter((g) => g.skills.length > 0); // groups with no items are hidden
}

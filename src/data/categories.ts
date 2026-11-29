import type { ProjectCategory } from "@/types/portfolio";

/** Filter button labels on the Projects page. Safe to import from client components. */
export const CATEGORY_LABELS: Record<ProjectCategory, string> = {
  web: "Web Development",
  ai_ml: "AI / ML",
  desktop: "Desktop Apps",
  databases: "Databases",
  other: "Other",
};

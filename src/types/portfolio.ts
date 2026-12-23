export type ProjectCategory = "web" | "ai_ml" | "desktop" | "databases" | "other";

export interface ProjectFeature {
  id: string;
  title: string;
  description: string | null;
  icon: string | null;
  sort_order: number;
}

export interface ProjectImage {
  id: string;
  url: string;
  alt: string;
  sort_order: number;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  summary: string;
  overview: string | null;
  category: ProjectCategory;
  domain: string | null;
  role: string | null;
  timeline: string | null;
  team_size: string | null;
  tags: string[];
  tech_stack: string[];
  learnings: string | null;
  github_url: string | null;
  live_url: string | null;
  cover_image_url: string | null;
  sort_order: number;
}

export interface ProjectDetail extends Project {
  project_features: ProjectFeature[];
  project_images: ProjectImage[];
}

export interface Skill {
  id: string;
  name: string;
  sort_order: number;
}

export interface SkillCategory {
  id: string;
  name: string;
  description: string | null;
  sort_order: number;
  skills: Skill[];
}

export interface Experience {
  id: string;
  role: string;
  organization: string;
  location: string | null;
  start_date: string;
  end_date: string | null;
  is_current: boolean;
  responsibilities: string[];
  images: { url: string; alt: string }[];
  sort_order: number;
}

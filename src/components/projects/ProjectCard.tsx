import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { GithubIcon } from "@/components/ui/BrandIcons";
import Tag from "@/components/ui/Tag";
import type { Project } from "@/types/portfolio";
import ProjectPreview from "./ProjectPreview";

const linkCls = "focus-ring relative z-10 inline-flex items-center gap-1.5 rounded-md text-foreground/90 transition-colors hover:text-white";

export default function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="flower-tile group relative flex h-full flex-col rounded-2xl border border-line bg-white/[0.03] p-4 backdrop-blur-sm transition-colors hover:border-white/35 hover:bg-white/[0.06] focus-within:border-white/60">
      <ProjectPreview project={project} />
      <h2 className="mt-4 text-xl font-semibold leading-snug">
        {/* stretched link: the whole card opens the details page */}
        <Link href={`/projects/${project.slug}`} className="outline-none after:absolute after:inset-0 after:rounded-2xl">
          {project.title}
        </Link>
      </h2>
      <p className="mt-2 text-[15px] font-light leading-snug text-muted">{project.summary}</p>
      <ul aria-label="Technologies" className="mb-5 mt-4 flex flex-wrap gap-2">
        {project.tags.map((t) => (
          <li key={t}>
            <Tag>{t}</Tag>
          </li>
        ))}
      </ul>
      <div className="mt-auto flex items-center gap-4 border-t border-line pt-4 text-sm">
        {project.live_url && (
          <a href={project.live_url} target="_blank" rel="noopener noreferrer" className={linkCls}>
            Live Demo <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        )}
        {project.github_url && (
          <a href={project.github_url} target="_blank" rel="noopener noreferrer" className={linkCls}>
            <GithubIcon className="size-4" /> GitHub
          </a>
        )}
        <span className="ml-auto inline-flex items-center gap-1.5 text-muted transition-colors group-hover:text-white">
          View details <ArrowRight className="size-4" aria-hidden="true" />
        </span>
      </div>
    </article>
  );
}

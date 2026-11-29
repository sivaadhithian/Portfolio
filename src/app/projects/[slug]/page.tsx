import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import DeviceFrame from "@/components/projects/DeviceFrame";
import { Facts, Features, Learned, Overview, TechStack, type Fact } from "@/components/projects/ProjectSections";
import Slideshow from "@/components/projects/Slideshow";
import { ButtonLink } from "@/components/ui/Button";
import { GithubIcon } from "@/components/ui/BrandIcons";
import Container from "@/components/ui/Container";
import Reveal from "@/components/ui/Reveal";
import { CATEGORY_LABELS } from "@/data/categories";
import { getProjectDetailBySlug, getProjectSlugs } from "@/data/projects";
import type { ProjectDetail } from "@/types/portfolio";

export function generateStaticParams() {
  return getProjectSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata(props: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const project = getProjectDetailBySlug(slug);
  if (!project) return { title: "Project not found" };
  return { title: project.title, description: project.summary };
}

function Links({ project }: { project: ProjectDetail }) {
  if (!project.live_url && !project.github_url) return null;
  return (
    <div className="flex flex-wrap gap-4">
      {project.live_url && (
        <ButtonLink href={project.live_url} external>
          <span>Live Demo</span>
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </ButtonLink>
      )}
      {project.github_url && (
        <ButtonLink href={project.github_url} external variant="outline">
          <GithubIcon className="size-4" />
          <span>GitHub Repository</span>
        </ButtonLink>
      )}
    </div>
  );
}

export default async function ProjectPage(props: PageProps<"/projects/[slug]">) {
  const { slug } = await props.params;
  const project = getProjectDetailBySlug(slug);
  if (!project) notFound();

  const images = project.project_images.map((i) => ({ url: i.url, alt: i.alt }));
  const heroImage = images[0] ?? (project.cover_image_url ? { url: project.cover_image_url, alt: `${project.title} preview` } : null);

  const facts: Fact[] = [
    { label: "Category", value: project.domain ?? CATEGORY_LABELS[project.category], icon: "layers" },
    ...(project.timeline ? [{ label: "Timeline", value: project.timeline, icon: "calendar-days" } as Fact] : []),
    ...(project.role ? [{ label: "Role", value: project.role, icon: "user" } as Fact] : []),
    ...(project.team_size ? [{ label: "Team Size", value: project.team_size, icon: "users" } as Fact] : []),
  ];
  const hasDetails = !!(project.overview || project.project_features.length || project.learnings);

  return (
    <article className="min-h-dvh">
      <Container wide className="pb-28 pt-28 bp-lg:pt-32">
        <Link href="/projects" className="focus-ring inline-flex items-center gap-2 rounded-md text-sm text-foreground/80 transition-colors hover:text-white">
          <ArrowLeft className="size-4" aria-hidden="true" /> Back to Projects
        </Link>

        <div className={heroImage ? "mt-8 grid items-center gap-10 bp-lg:grid-cols-[1fr_1fr]" : "mt-8"}>
          <Reveal>
            <p className="text-sm uppercase tracking-[0.4em] text-muted">Project</p>
            <h1 className="text-metal mt-2 w-fit text-[clamp(40px,calc(var(--vw)*6),88px)] font-extralight leading-[1.05] tracking-tight">{project.title}</h1>
            <p className="mt-5 max-w-xl text-xl font-light leading-8 text-foreground/85">{project.summary}</p>
            <div className="mt-7">
              <Links project={project} />
            </div>
          </Reveal>
          {heroImage && (
            <Reveal delay={0.15}>
              {images.length > 0 ? (
                <Slideshow images={images} device />
              ) : (
                <DeviceFrame src={heroImage.url} alt={heroImage.alt} />
              )}
            </Reveal>
          )}
        </div>

        <div className="mt-14 space-y-12">
          {(project.overview || facts.length > 0) && (
            <div className="grid gap-5 bp-lg:grid-cols-[2fr_1fr]">
              {project.overview && <Overview text={project.overview} />}
              <div className={project.overview ? "" : "bp-lg:col-span-2 bp-lg:max-w-md"}>
                <Facts rows={facts} />
              </div>
            </div>
          )}

          {project.project_features.length > 0 && <Features items={project.project_features} />}

          <TechStack items={project.tech_stack} />

          {(project.learnings || project.live_url || project.github_url) && (
            <div className="grid items-center gap-6 bp-lg:grid-cols-[1.4fr_1fr]">
              {project.learnings ? <Learned text={project.learnings} /> : <div />}
              <div className="bp-lg:justify-self-end">
                <Links project={project} />
              </div>
            </div>
          )}

          {!hasDetails && <p className="font-light text-muted">More details about this project are coming soon.</p>}
        </div>
      </Container>
    </article>
  );
}

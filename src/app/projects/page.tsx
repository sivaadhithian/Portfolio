import type { Metadata } from "next";
import ProjectBrowser from "@/components/projects/ProjectBrowser";
import ProjectStats from "@/components/projects/ProjectStats";
import Container from "@/components/ui/Container";
import PageHeading from "@/components/ui/PageHeading";
import Reveal from "@/components/ui/Reveal";
import { getProjects } from "@/data/projects";

export const metadata: Metadata = {
  title: "Projects",
  description: "Projects by Sivaadhithian, from web applications to AI tools.",
};

export default function ProjectsPage() {
  const projects = getProjects();
  // Stats are computed from the real project list, not hard-coded.
  const technologies = new Set(projects.flatMap((p) => p.tags)).size;
  const domains = new Set(projects.map((p) => p.category).filter((c) => c !== "other")).size;

  return (
    <section className="min-h-dvh">
      <Container wide className="pb-28 pt-32 bp-lg:pt-36">
        <div className="flex flex-col gap-10 bp-lg:flex-row bp-lg:items-end bp-lg:justify-between">
          <Reveal>
            <PageHeading eyebrow="Projects" bold="My" rest="Projects" />
            <p className="mt-6 max-w-2xl text-lg font-light leading-8 text-foreground/80">
              A collection of projects I&apos;ve worked on, ranging from web applications to AI tools. Each project
              reflects my passion for building real-world solutions and exploring new technologies.
            </p>
          </Reveal>
          <Reveal delay={0.15}>
            <ProjectStats
              stats={[
                { value: String(projects.length), label: "Projects" },
                { value: String(technologies), label: "Technologies" },
                { value: String(domains), label: "Domains" },
              ]}
            />
          </Reveal>
        </div>
        <Reveal delay={0.3} className="mt-10">
          <ProjectBrowser projects={projects} />
        </Reveal>
      </Container>
    </section>
  );
}

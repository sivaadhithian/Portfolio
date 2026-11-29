import type { Metadata } from "next";
import SkillGroup from "@/components/skills/SkillGroup";
import Container from "@/components/ui/Container";
import EmptyState from "@/components/ui/EmptyState";
import PageHeading from "@/components/ui/PageHeading";
import Reveal from "@/components/ui/Reveal";
import { SKILLS_PAGE } from "@/content/content";
import { getSkillCategories } from "@/data/skills";

export const metadata: Metadata = {
  title: "Skills",
  description: "Technologies, tools and concepts Sivaadhithian has learned and worked with.",
};

export default function SkillsPage() {
  const groups = getSkillCategories();
  return (
    <section className="min-h-dvh">
      <Container wide className="pb-28 pt-32 bp-lg:pt-36">
        <Reveal>
          <PageHeading eyebrow="Skills" bold="My" rest="Skills" />
          <p className="mt-6 max-w-2xl text-lg font-light leading-8 text-foreground/80">{SKILLS_PAGE.intro}</p>
        </Reveal>
        {groups.length > 0 ? (
          <div className="mt-12 space-y-10">
            {groups.map((g, i) => (
              <Reveal key={g.id} delay={0.1 + i * 0.07}>
                <SkillGroup group={g} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="mt-12">
            <EmptyState title="No skills listed yet" />
          </div>
        )}
      </Container>
    </section>
  );
}

import type { Metadata } from "next";
import AchievementList from "@/components/experience/AchievementList";
import ExperienceTimeline from "@/components/experience/ExperienceTimeline";
import { ButtonLink } from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import EmptyState from "@/components/ui/EmptyState";
import PageHeading from "@/components/ui/PageHeading";
import Reveal from "@/components/ui/Reveal";
import { ACHIEVEMENTS_TITLE, EXPERIENCE_PAGE } from "@/content/content";
import { getAchievements } from "@/data/achievements";
import { getExperience } from "@/data/experience";

export const metadata: Metadata = {
  title: "Experience",
  description: "Roles, internships and responsibilities of Sivaadhithian.",
};

export default function ExperiencePage() {
  const items = getExperience();
  const achievements = getAchievements();
  return (
    <section className="min-h-dvh">
      <Container wide className="pb-28 pt-32 bp-lg:pt-36">
        <Reveal>
          <PageHeading eyebrow="Experience" bold="My" rest="Experience" />
          <p className="mt-6 max-w-2xl text-lg font-light leading-8 text-foreground/80">{EXPERIENCE_PAGE.intro}</p>
        </Reveal>
        <div className="mt-12">
          {items.length > 0 ? (
            <Reveal delay={0.15} className="max-w-4xl">
              <ExperienceTimeline items={items} />
            </Reveal>
          ) : (
            <Reveal delay={0.15}>
              <EmptyState
                title={EXPERIENCE_PAGE.emptyTitle}
                text={EXPERIENCE_PAGE.emptyText}
                action={<ButtonLink href="/projects">View projects</ButtonLink>}
              />
            </Reveal>
          )}
        </div>

        {/* Hidden while ACHIEVEMENTS in content.ts is empty */}
        {achievements.length > 0 && (
          <Reveal delay={0.25} className="mt-16 max-w-4xl">
            <h2 className="text-metal w-fit text-3xl font-extralight tracking-tight bp-sm:text-4xl">{ACHIEVEMENTS_TITLE}</h2>
            <div aria-hidden="true" className="mb-8 mt-4 h-px w-14 bg-white/50" />
            <AchievementList items={achievements} />
          </Reveal>
        )}
      </Container>
    </section>
  );
}

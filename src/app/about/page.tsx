import type { Metadata } from "next";
import HighlightGrid from "@/components/about/HighlightGrid";
import Interests from "@/components/about/Interests";
import Container from "@/components/ui/Container";
import PageHeading from "@/components/ui/PageHeading";
import Reveal from "@/components/ui/Reveal";
import ScrollHint from "@/components/ui/ScrollHint";
import { ABOUT } from "@/content/content";

export const metadata: Metadata = {
  title: "About",
  description: "About Sivaadhithian: a Computer Science Engineering student interested in DevOps and building real-world solutions.",
};

export default function AboutPage() {
  return (
    <section className="relative min-h-dvh">
      <Container wide className="grid gap-12 pb-36 pt-36 bp-lg:grid-cols-[1.1fr_1fr] bp-lg:gap-10 bp-lg:pt-40">
        <div>
          <Reveal>
            <PageHeading eyebrow="About me" bold="More" rest="About Me" />
          </Reveal>
          <Reveal delay={0.15}>
            <p className="mt-8 max-w-[40rem] text-lg font-light leading-8 text-foreground/80">{ABOUT.intro}</p>
          </Reveal>
          <Reveal delay={0.3}>
            <Interests items={ABOUT.interests} />
          </Reveal>
        </div>

        <div className="bp-lg:self-center">
          <Reveal delay={0.2}>
            <HighlightGrid items={ABOUT.highlights} />
          </Reveal>
        </div>
      </Container>
      <ScrollHint />
    </section>
  );
}

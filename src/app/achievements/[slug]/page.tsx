import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { KIND_LABEL } from "@/components/experience/AchievementList";
import ExperienceSlideshow from "@/components/experience/ExperienceSlideshow";
import { ButtonLink } from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import GlassCard from "@/components/ui/GlassCard";
import Reveal from "@/components/ui/Reveal";
import { getAchievement, getAchievements } from "@/data/achievements";
import { formatMonth } from "@/data/experience";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  const slugs = getAchievements().map((a) => ({ slug: a.slug }));
  // Next.js needs at least one entry; "_" has no page and shows the 404 below.
  return slugs.length > 0 ? slugs : [{ slug: "_" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const a = getAchievement(slug);
  if (!a) return { title: "Achievement not found" };
  return { title: a.title, description: a.summary ?? `${a.title} from ${a.issuer}.` };
}

export default async function AchievementPage({ params }: Props) {
  const { slug } = await params;
  const a = getAchievement(slug);
  if (!a) notFound();

  return (
    <section className="min-h-dvh">
      <Container className="pb-28 pt-32 bp-lg:pt-36">
        <Reveal>
          <ButtonLink href="/experience">← Back to Experience</ButtonLink>
          <div className="mt-8">
            <p className="text-sm uppercase tracking-[0.3em] text-muted">{a.kind ? KIND_LABEL[a.kind] : "Achievement"}</p>
            <h1 className="text-metal mt-3 text-4xl font-extralight tracking-tight bp-sm:text-5xl">{a.title}</h1>
          </div>
          <p className="mt-4 text-lg font-light text-foreground/85">
            {a.issuer} <span className="text-muted">· {formatMonth(a.date)}</span>
          </p>
        </Reveal>

        {a.images.length > 0 && (
          <Reveal delay={0.1} className="mt-10">
            <GlassCard className="p-3 bp-sm:p-4">
              <ExperienceSlideshow images={a.images} />
            </GlassCard>
          </Reveal>
        )}

        {(a.description.length > 0 || a.link) && (
          <Reveal delay={0.2} className="mt-10 max-w-3xl">
            {a.description.map((p, i) => (
              <p key={i} className="mb-5 text-lg font-light leading-8 text-foreground/80">
                {p}
              </p>
            ))}
            {a.link && (
              <a
                href={a.link}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring inline-block rounded-full border border-line px-6 py-2 text-sm hover:bg-white/10"
              >
                View credential ↗
              </a>
            )}
          </Reveal>
        )}
      </Container>
    </section>
  );
}

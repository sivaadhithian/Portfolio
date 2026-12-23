import Link from "next/link";
import { ArrowRight } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import { formatMonth } from "@/data/experience";
import type { AchievementItem } from "@/data/achievements";

export const KIND_LABEL = {
  hackathon: "Hackathon",
  certificate: "Certificate",
  award: "Award",
  other: "Other",
} as const;

export default function AchievementList({ items }: { items: readonly AchievementItem[] }) {
  return (
    <ul className="space-y-4">
      {items.map((a) => (
        <li key={a.id}>
          <Link href={`/achievements/${a.slug}`} className="focus-ring group block rounded-[1.25rem]">
            <GlassCard className="p-4 transition-colors group-hover:bg-white/10 bp-sm:p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="text-lg font-semibold">{a.title}</h3>
                <span className="text-sm tracking-wide text-muted">{formatMonth(a.date)}</span>
              </div>
              <p className="mt-1 text-base font-light text-foreground/85">{a.issuer}</p>
              {a.summary && <p className="mt-2 text-[15px] font-light leading-relaxed text-foreground/70">{a.summary}</p>}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                {a.kind ? <span className="rounded-full border border-line px-3 py-0.5 text-muted">{KIND_LABEL[a.kind]}</span> : <span />}
                <span className="inline-flex items-center gap-1 text-foreground/80 group-hover:text-foreground">
                  View details <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </GlassCard>
          </Link>
        </li>
      ))}
    </ul>
  );
}

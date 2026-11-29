import { ExternalLink } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import Icon, { type IconName } from "@/components/ui/Icon";
import Tag from "@/components/ui/Tag";
import type { AchievementItem } from "@/data/achievements";
import { formatMonth } from "@/data/experience";

const KIND_LABEL = { hackathon: "Hackathon", certificate: "Certificate", award: "Award", other: "Other" } as const;
const KIND_ICON: Record<keyof typeof KIND_LABEL, IconName> = {
  hackathon: "rocket",
  certificate: "graduation-cap",
  award: "trophy",
  other: "zap",
};

export default function AchievementList({ items }: { items: readonly AchievementItem[] }) {
  return (
    <ul className="grid gap-5 bp-sm:grid-cols-2">
      {items.map((a) => (
        <li key={a.id}>
          <GlassCard className="flex h-full flex-col gap-3 p-6">
            <div className="flex items-start justify-between gap-3">
              <span className="flower-icon grid size-11 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/5">
                <Icon name={a.kind ? KIND_ICON[a.kind] : "trophy"} className="size-5" />
              </span>
              {a.kind && <Tag>{KIND_LABEL[a.kind]}</Tag>}
            </div>
            <h3 className="text-lg font-semibold leading-snug">{a.title}</h3>
            <p className="text-[15px] font-light text-foreground/85">{a.issuer}</p>
            <p className="text-sm tracking-wide text-muted">{formatMonth(a.date)}</p>
            {a.link && (
              <a
                href={a.link}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring mt-auto inline-flex w-fit items-center gap-1.5 rounded-md pt-1 text-sm font-medium underline underline-offset-4"
              >
                View
                <ExternalLink className="size-3.5" aria-hidden="true" />
                <span className="sr-only">{a.title} (opens in a new tab)</span>
              </a>
            )}
          </GlassCard>
        </li>
      ))}
    </ul>
  );
}

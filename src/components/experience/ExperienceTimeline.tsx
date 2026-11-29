import GlassCard from "@/components/ui/GlassCard";
import { formatMonth } from "@/data/experience";
import type { Experience } from "@/types/portfolio";

export default function ExperienceTimeline({ items }: { items: readonly Experience[] }) {
  return (
    <ol className="relative ml-3 space-y-8 border-l border-line pl-8 bp-sm:ml-4 bp-sm:pl-10">
      {items.map((e) => (
        <li key={e.id} className="relative">
          <span aria-hidden="true" className="flower-dot absolute -left-[37px] top-7 size-3 rounded-full bg-white ring-4 ring-black/70 bp-sm:-left-[45px]" />
          <GlassCard className="p-6 bp-sm:p-8">
            <h2 className="text-xl font-semibold bp-sm:text-2xl">{e.role}</h2>
            <p className="mt-1 text-base font-light text-foreground/85">
              {e.organization}
              {e.location && <span className="text-muted"> · {e.location}</span>}
            </p>
            <p className="mt-1 text-sm tracking-wide text-muted">
              {e.end_date === e.start_date ? formatMonth(e.start_date) : `${formatMonth(e.start_date)} – ${e.end_date ? formatMonth(e.end_date) : "Present"}`}
            </p>
            {e.responsibilities.length > 0 && (
              <ul className="mt-5 list-disc space-y-2 pl-5 text-[15px] font-light leading-relaxed text-foreground/80 marker:text-white/40">
                {e.responsibilities.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            )}
          </GlassCard>
        </li>
      ))}
    </ol>
  );
}

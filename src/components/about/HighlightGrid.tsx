import GlassCard from "@/components/ui/GlassCard";
import Icon from "@/components/ui/Icon";
import type { Highlight } from "@/content/content";

export default function HighlightGrid({ items }: { items: readonly Highlight[] }) {
  return (
    <GlassCard className="p-3 bp-sm:p-4">
      <ul className="grid gap-3 bp-sm:grid-cols-2">
        {items.map((h) => (
          <li key={h.title} className="flower-tile flex items-start gap-3.5 rounded-2xl border border-line bg-white/[0.03] p-5">
            <span className="flower-icon grid size-12 shrink-0 place-items-center rounded-xl border border-line bg-white/[0.06]">
              <Icon name={h.icon} className="size-6 text-white" />
            </span>
            <div>
              <h2 className="text-[17px] font-semibold">{h.title}</h2>
              <p className="mt-1.5 text-[15px] font-light leading-snug text-muted">{h.description}</p>
            </div>
          </li>
        ))}
      </ul>
    </GlassCard>
  );
}

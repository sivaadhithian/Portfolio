import GlassCard from "@/components/ui/GlassCard";
import Icon, { isIconName, type IconName } from "@/components/ui/Icon";
import Tag from "@/components/ui/Tag";
import type { ProjectFeature } from "@/types/portfolio";

export function SectionTitle({ id, children }: { id: string; children: string }) {
  return (
    <h2 id={id} className="text-2xl font-semibold">
      {children}
    </h2>
  );
}

export function Overview({ text }: { text: string }) {
  return (
    <GlassCard className="h-full p-6 bp-sm:p-8">
      <SectionTitle id="overview-title">Project Overview</SectionTitle>
      <p className="mt-4 whitespace-pre-line text-base font-light leading-7 text-foreground/80">{text}</p>
    </GlassCard>
  );
}

export interface Fact {
  label: string;
  value: string;
  icon: IconName;
}

export function Facts({ rows }: { rows: readonly Fact[] }) {
  return (
    <GlassCard className="h-full p-6 bp-sm:p-8">
      <h2 className="sr-only">Project details</h2>
      <dl className="space-y-5">
        {rows.map((r) => (
          <div key={r.label} className="grid grid-cols-[28px_6rem_1fr] items-center gap-x-3">
            <Icon name={r.icon} className="size-5 text-white/80" />
            <dt className="text-[15px] font-light text-muted">{r.label}</dt>
            <dd className="text-base font-light">{r.value}</dd>
          </div>
        ))}
      </dl>
    </GlassCard>
  );
}

export function Features({ items }: { items: readonly ProjectFeature[] }) {
  return (
    <section aria-labelledby="features-title">
      <SectionTitle id="features-title">Key Features</SectionTitle>
      <ul className="mt-5 grid gap-4 bp-md:grid-cols-2 bp-xl:grid-cols-3">
        {items.map((f) => (
          <li key={f.id} className="flower-tile flex items-start gap-4 rounded-2xl border border-line bg-white/[0.03] p-5">
            <span className="flower-icon grid size-14 shrink-0 place-items-center rounded-xl border border-line bg-white/[0.06]">
              <Icon name={isIconName(f.icon) ? f.icon : "layers"} className="size-7 text-white" />
            </span>
            <div>
              <h3 className="text-[17px] font-semibold">{f.title}</h3>
              {f.description && <p className="mt-1.5 text-[15px] font-light leading-snug text-muted">{f.description}</p>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function TechStack({ items }: { items: readonly string[] }) {
  return (
    <section aria-labelledby="stack-title">
      <SectionTitle id="stack-title">Tech Stack</SectionTitle>
      <ul className="mt-5 flex flex-wrap gap-3">
        {items.map((t) => (
          <li key={t}>
            <Tag className="px-5 py-2.5 text-sm">{t}</Tag>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Learned({ text }: { text: string }) {
  return (
    <GlassCard className="h-full p-6 bp-sm:p-8">
      <SectionTitle id="learned-title">What I Learned</SectionTitle>
      <p className="mt-4 whitespace-pre-line text-base font-light leading-7 text-foreground/80">{text}</p>
    </GlassCard>
  );
}

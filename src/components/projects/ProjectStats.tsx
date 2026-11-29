export interface Stat {
  value: string;
  label: string;
}

export default function ProjectStats({ stats }: { stats: readonly Stat[] }) {
  return (
    <dl className="flex flex-wrap gap-y-4">
      {stats.map((s, i) => (
        <div
          key={s.label}
          className={`flex flex-col-reverse items-center px-6 text-center ${i > 0 ? "border-l border-line" : ""}`}
        >
          <dt className="mt-1 text-sm font-light text-muted">{s.label}</dt>
          <dd className="flower-num text-3xl font-semibold bp-sm:text-4xl">{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}

import Icon from "@/components/ui/Icon";
import type { Interest } from "@/content/content";

export default function Interests({ items }: { items: readonly Interest[] }) {
  return (
    <section aria-labelledby="interests-title" className="mt-12">
      <h2 id="interests-title" className="text-2xl font-semibold">My Interests</h2>
      <ul className="mt-5 flex flex-wrap gap-3">
        {items.map((i) => (
          <li
            key={i.label}
            className="flower-chip inline-flex items-center gap-2.5 rounded-full border border-white/35 bg-white/[0.02] px-5 py-2.5 text-[15px] font-light"
          >
            <Icon name={i.icon} className="size-5 text-white/85" />
            {i.label}
          </li>
        ))}
      </ul>
    </section>
  );
}

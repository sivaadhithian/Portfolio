"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import ExperienceSlideshow from "@/components/experience/ExperienceSlideshow";
import GlassCard from "@/components/ui/GlassCard";
import { cn } from "@/lib/utils";
import type { Experience } from "@/types/portfolio";

interface Entry {
  item: Experience;
  dateLabel: string;
}

/**
 * A sideways-scrolling row of small boxes, one per experience; click one to read it below.
 *
 * Every box carries the site's shared "flower-tile" class, so the corner decoration comes from globals.css
 * like everywhere else: a floating planet in dark mode, a flower in light mode (Earth, Mars, Saturn, ... in
 * order, same as the About page). Nothing is drawn here, so nothing can disagree with the theme.
 */
export default function ExperiencePlanets({ entries }: { entries: readonly Entry[] }) {
  const [selected, setSelected] = useState(0);
  const [moreToScroll, setMoreToScroll] = useState(false);
  const scroller = useRef<HTMLUListElement>(null);
  const tiles = useRef<(HTMLButtonElement | null)[]>([]);

  const measure = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    setMoreToScroll(el.scrollWidth - el.clientWidth - el.scrollLeft > 8);
  }, []);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure, entries.length]);

  const choose = (i: number) => {
    setSelected(i);
    tiles.current[i]?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  };

  const current = entries[Math.min(selected, entries.length - 1)];
  const e = current.item;

  return (
    <div>
      {/* The extra top and right padding on each <li> leaves room for the corner planet / flower,
          which sticks out of its box and would otherwise be cut off by the scrolling row. */}
      <ul
        ref={scroller}
        onScroll={measure}
        aria-label="Experience"
        className="flex snap-x overflow-x-auto px-6 pb-8 [mask-image:linear-gradient(to_right,transparent,#000_20px,#000_calc(100%_-_48px),transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {entries.map(({ item, dateLabel }, i) => {
          const active = i === selected;
          return (
            <li key={item.id} className="shrink-0 snap-center pr-5 pt-6">
              <button
                ref={(node) => {
                  tiles.current[i] = node;
                }}
                type="button"
                aria-pressed={active}
                onClick={() => choose(i)}
                className={cn(
                  "flower-tile focus-ring block h-full w-60 rounded-2xl border border-line bg-white/[0.03] p-5 text-left backdrop-blur-sm transition-all hover:bg-white/[0.07] bp-sm:w-64",
                  active ? "outline-2 outline-offset-2 outline-foreground/60" : "opacity-85 hover:opacity-100",
                )}
              >
                <span className="block text-xs tracking-wide text-muted">{dateLabel}</span>
                <span className="mt-2 line-clamp-2 block text-[17px] font-semibold leading-snug">{item.role}</span>
                <span className="mt-1 line-clamp-1 block text-[15px] font-light text-muted">{item.organization}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <p
        aria-hidden={!moreToScroll}
        className={cn("-mt-4 flex items-center gap-3 text-xs uppercase tracking-[0.25em] text-muted transition-opacity", moreToScroll ? "opacity-100" : "opacity-0")}
      >
        <span className="h-px flex-1 bg-line" />
        Scroll to view more →
        <span className="h-px flex-1 bg-line" />
      </p>

      {/* Details of the chosen experience */}
      <div className="mt-8" aria-live="polite">
        <GlassCard key={e.id} className="p-4 bp-sm:p-6">
          <div className={e.images.length ? "grid gap-6 bp-lg:grid-cols-[5fr_6fr] bp-lg:items-center" : undefined}>
            {e.images.length > 0 && <ExperienceSlideshow images={e.images} />}
            <div className={e.images.length ? "bp-lg:border-l bp-lg:border-line bp-lg:pl-8" : undefined}>
              <h2 className="text-xl font-semibold bp-sm:text-2xl">{e.role}</h2>
              <p className="mt-1 text-base font-light text-foreground/85">
                {e.organization}
                {e.location && <span className="text-muted"> · {e.location}</span>}
              </p>
              <p className="mt-1 text-sm tracking-wide text-muted">{current.dateLabel}</p>
              {e.responsibilities.length > 0 && (
                <ul className="mt-5 list-disc space-y-2 pl-5 text-[15px] font-light leading-relaxed text-foreground/80 marker:text-muted">
                  {e.responsibilities.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
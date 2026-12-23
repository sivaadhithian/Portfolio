"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

/** Time each picture stays on screen. */
const INTERVAL_MS = 4000;

const QUERY = "(prefers-reduced-motion: reduce)";
function subscribe(onChange: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

const round =
  "focus-ring absolute grid place-items-center rounded-full border border-white/30 bg-black/60 text-white hover:bg-black/80";

export default function ExperienceSlideshow({ images }: { images: readonly { url: string; alt: string }[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const reduced = useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => true);
  const count = images.length;
  const running = count > 1 && !reduced && !paused && !hovered && !focused;

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % count), INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [running, index, count]);

  const go = (step: number) => setIndex((i) => (i + step + count) % count);

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label="Experience pictures"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setFocused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocused(false)}
      className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-line bg-black/50"
    >
      {images.map((img, i) => (
        <Image
          key={img.url + i}
          src={img.url}
          alt={img.alt}
          fill
          sizes="(min-width: 1024px) 560px, 92vw"
          aria-hidden={i !== index}
          className={cn("object-cover transition-opacity duration-700 motion-reduce:transition-none", i === index ? "opacity-100" : "opacity-0")}
        />
      ))}
      {count > 1 && (
        <>
          <button type="button" onClick={() => go(-1)} aria-label="Previous picture" className={cn(round, "left-3 top-1/2 size-9 -translate-y-1/2")}>
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Next picture" className={cn(round, "right-3 top-1/2 size-9 -translate-y-1/2")}>
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
          {!reduced && (
            <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play slideshow" : "Pause slideshow"} className={cn(round, "right-3 top-3 size-7")}>
              {paused ? <Play className="size-3" aria-hidden="true" /> : <Pause className="size-3" aria-hidden="true" />}
            </button>
          )}
          <div className="absolute inset-x-0 bottom-2 flex justify-center">
            {images.map((img, i) => (
              <button key={img.url + i} type="button" onClick={() => setIndex(i)} aria-label={`Show picture ${i + 1}`} aria-current={i === index} className="focus-ring rounded-full p-1.5">
                <span className={cn("block size-2.5 rounded-full", i === index ? "bg-white" : "bg-white/40")} />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

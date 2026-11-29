"use client";

import { useEffect, useState, useSyncExternalStore, type FocusEvent, type KeyboardEvent } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SlideImage {
  url: string;
  alt: string;
}

/** Seconds each screenshot stays on screen before the next one appears. */
const SECONDS_PER_SLIDE = 4;
const INTERVAL_MS = SECONDS_PER_SLIDE * 1000;

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia(REDUCED_MOTION);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/**
 * Small automatic screenshot slideshow. It advances by itself, pauses while the mouse is over it or
 * keyboard focus is inside it, has a pause/play button, and does not autoplay for people who prefer
 * reduced motion. Previous/next buttons, arrow keys and thumbnails still work (and restart the timer).
 * With `device`, the pictures play inside a laptop frame (used at the top of a project page).
 */
export default function Slideshow({ images, device = false }: { images: readonly SlideImage[]; device?: boolean }) {
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => true, // server render: no autoplay until the browser confirms the preference
  );

  const count = images.length;
  const auto = count > 1 && !reducedMotion;
  const running = auto && !userPaused && !hovered && !focused;

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % count), INTERVAL_MS);
    return () => window.clearTimeout(timer); // restarts after every slide change, manual or automatic
  }, [running, index, count]);

  if (count === 0) return null;

  const go = (step: number) => setIndex((i) => (i + step + count) % count);
  const onKeyDown = (e: KeyboardEvent) => {
    if (count < 2) return;
    if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
    if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
  };
  const onFocus = (e: FocusEvent) => {
    if ((e.target as HTMLElement).matches(":focus-visible")) setFocused(true); // keyboard focus only, not mouse clicks
  };
  const onBlur = (e: FocusEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
  };
  const round =
    "focus-ring grid place-items-center rounded-full border border-white/30 bg-black/60 text-white backdrop-blur transition-colors hover:bg-black/80";

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Project screenshots"
      onKeyDown={onKeyDown}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={onFocus}
      onBlurCapture={onBlur}
      className={cn("focus-ring w-full rounded-2xl", device ? "max-w-[640px]" : "max-w-[560px]")}
      tabIndex={count > 1 ? 0 : undefined}
    >
      {device ? (
        <>
          <div className="rounded-[18px] border border-white/20 bg-black p-2 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]">
            <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-black">
        {images.map((img, i) => (
          <Image
            key={img.url + i}
            src={img.url}
            alt={img.alt}
            fill
            sizes="(min-width: 640px) 640px, 92vw"
            priority={i === 0}
            aria-hidden={i !== index}
            className={cn(
              "object-contain transition-opacity duration-700 motion-reduce:transition-none",
              i === index ? "opacity-100" : "pointer-events-none opacity-0",
            )}
          />
        ))}

        {count > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Previous screenshot" className={cn(round, "absolute left-2 top-1/2 size-9 -translate-y-1/2")}>
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next screenshot" className={cn(round, "absolute right-2 top-1/2 size-9 -translate-y-1/2")}>
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
            {auto && (
              <button
                type="button"
                onClick={() => setUserPaused((p) => !p)}
                aria-label={userPaused ? "Play slideshow" : "Pause slideshow"}
                className={cn(round, "absolute bottom-2 left-2 size-8")}
              >
                {userPaused ? <Play className="size-3.5" aria-hidden="true" /> : <Pause className="size-3.5" aria-hidden="true" />}
              </button>
            )}
            <span className="absolute bottom-2 right-2 rounded-full bg-black/60 px-2.5 py-0.5 text-xs text-white/90">
              {index + 1} / {count}
            </span>
            {running && (
              <span
                key={index}
                aria-hidden="true"
                className="slide-progress absolute inset-x-0 bottom-0 h-0.5 origin-left bg-white/70"
                style={{ animationDuration: `${INTERVAL_MS}ms` }}
              />
            )}
          </>
        )}
            </div>
          </div>
          <div aria-hidden="true" className="mx-auto -mt-px h-3 w-[108%] -translate-x-[3.7%] rounded-b-2xl bg-gradient-to-b from-white/30 to-white/5" />
        </>
      ) : (
        <div className="relative aspect-video overflow-hidden rounded-2xl border border-line bg-black/50">
        {images.map((img, i) => (
          <Image
            key={img.url + i}
            src={img.url}
            alt={img.alt}
            fill
            sizes="(min-width: 640px) 560px, 92vw"
            priority={i === 0}
            aria-hidden={i !== index}
            className={cn(
              "object-contain transition-opacity duration-700 motion-reduce:transition-none",
              i === index ? "opacity-100" : "pointer-events-none opacity-0",
            )}
          />
        ))}

        {count > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Previous screenshot" className={cn(round, "absolute left-2 top-1/2 size-9 -translate-y-1/2")}>
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next screenshot" className={cn(round, "absolute right-2 top-1/2 size-9 -translate-y-1/2")}>
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
            {auto && (
              <button
                type="button"
                onClick={() => setUserPaused((p) => !p)}
                aria-label={userPaused ? "Play slideshow" : "Pause slideshow"}
                className={cn(round, "absolute bottom-2 left-2 size-8")}
              >
                {userPaused ? <Play className="size-3.5" aria-hidden="true" /> : <Pause className="size-3.5" aria-hidden="true" />}
              </button>
            )}
            <span className="absolute bottom-2 right-2 rounded-full bg-black/60 px-2.5 py-0.5 text-xs text-white/90">
              {index + 1} / {count}
            </span>
            {running && (
              <span
                key={index}
                aria-hidden="true"
                className="slide-progress absolute inset-x-0 bottom-0 h-0.5 origin-left bg-white/70"
                style={{ animationDuration: `${INTERVAL_MS}ms` }}
              />
            )}
          </>
        )}
        </div>
      )}

      {/* Screen readers: announce slide changes only when the slideshow is not rotating on its own. */}
      <p className="sr-only" role="status" aria-live={running ? "off" : "polite"}>
        Screenshot {index + 1} of {count}: {images[index].alt}
      </p>

      {count > 1 && (
        <ul className={cn("mt-3 flex gap-2 overflow-x-auto pb-1", device && "justify-center")}>
          {images.map((img, i) => (
            <li key={img.url + i} className="shrink-0">
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show screenshot ${i + 1}`}
                aria-current={i === index}
                className={cn(
                  "focus-ring relative block h-11 w-[72px] overflow-hidden rounded-md border bg-black/50 transition-opacity",
                  i === index ? "border-white opacity-100" : "border-line opacity-60 hover:opacity-100",
                )}
              >
                <Image src={img.url} alt="" fill sizes="72px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

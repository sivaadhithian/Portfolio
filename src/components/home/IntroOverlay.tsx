"use client";

import { useEffect, useRef } from "react";
import { INTRO_ONCE_PER_SESSION } from "@/data/site";
import { createIntro } from "./introEngine";

const SEEN_KEY = "sa-intro-seen";

/**
 * Click-to-enter galaxy intro. It only runs when the inline script in the root
 * layout set <html data-intro="active"> (homepage, on load, no reduced-motion preference). Otherwise it renders nothing visible.
 */
export default function IntroOverlay() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const mounted = useRef(false);

  useEffect(() => {
    const html = document.documentElement;
    const canvas = canvasRef.current;
    mounted.current = true;
    if (html.dataset.intro !== "active" || !canvas) return;

    rootRef.current?.focus();
    if (INTRO_ONCE_PER_SESSION) {
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {
        /* storage unavailable: intro may replay, harmless */
      }
    }

    const intro = createIntro(canvas, hintRef.current, {
      onReveal: () => { html.dataset.intro = "reveal"; },
      onDone: () => { html.dataset.intro = "done"; },
    });
    return () => {
      mounted.current = false;
      intro.destroy();
      // React StrictMode (dev) unmounts and remounts immediately. Only mark the intro
      // finished if the component is still gone after that remount had a chance to run.
      queueMicrotask(() => {
        if (!mounted.current) html.dataset.intro = "done";
      });
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="intro-overlay"
      role="button"
      tabIndex={0}
      aria-label="Enter the site. Click or press Enter."
    >
      <div className="intro-bg absolute inset-0 bg-[#030409]" />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />
      <div
        ref={hintRef}
        className="intro-hint pointer-events-none absolute inset-x-0 bottom-[9vh] text-center text-[15px] font-extralight tracking-[0.5em] text-[#cfd2e0] transition-opacity duration-1000"
        aria-hidden="true"
      >
        CLICK TO ENTER
        <small className="mt-2.5 block text-xs tracking-[0.35em] opacity-55">A UNIVERSE OF STARS</small>
      </div>
    </div>
  );
}

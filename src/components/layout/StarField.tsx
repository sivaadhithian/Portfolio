"use client";

import { useEffect, useRef } from "react";

interface Star {
  x: number; y: number; r: number; ph: number; sp: number; f: number;
  wm: boolean; blink: boolean; period: number; off: number;
}

const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** Overall star brightness (1 = full). */
const BRIGHTNESS = 0.8;
/** How much brighter a star gets at the peak of a blink. */
const BLINK_PEAK = 0.5;
/** Share of stars that blink on their own from time to time. */
const BLINK_SHARE = 0.22;

/**
 * Twinkling stars shown on every page. Two kinds of blink:
 *  - random: a few stars pop bright and fade, now and then;
 *  - scroll: a faint invisible slanted line sweeps across as you scroll, and each star flashes
 *    the moment the line touches it (only while scrolling).
 * Cursor proximity adds only a very faint lift. Based on the star field in portfolio_4.html.
 */
export default function StarField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const html = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0;
    let H = 0;
    let stars: Star[] = [];
    let mx = -999;
    let my = -999;
    let t0: number | null = null;
    let raf = 0;
    let lastY = window.scrollY;
    let speed = 0;
    let vis = 1; // 1 = night (stars shown), 0 = light theme (stars gone); eased so they fade with the sky

    // slanted scan line: unit normal
    const NX = 0.82;
    const NY = 0.57;

    function size() {
      W = canvas!.width = window.innerWidth;
      H = canvas!.height = window.innerHeight;
      const n = Math.floor((W * H) / 900);
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 0.5 + Math.random() * Math.random() * 1.6,
        ph: Math.random() * 6.28,
        sp: 0.5 + Math.random() * 1.8,
        f: 0.22 + Math.random() * 0.3,
        wm: Math.random() < 0.3,
        blink: Math.random() < BLINK_SHARE,
        period: 6 + Math.random() * 9,
        off: Math.random() * 15,
      }));
    }

    function frame(now: number) {
      ctx!.clearRect(0, 0, W, H);
      vis += ((html.dataset.theme === "light" ? 0 : 1) - vis) * (html.dataset.vt ? 1 : 0.08); // during the theme push they switch at once
      if (vis < 0.01) {
        // light theme: nothing to draw (and nothing to calculate)
      } else if (html.dataset.intro === "active") {
        t0 = null; // hidden until the intro reveals the page
      } else {
        if (t0 === null) t0 = now;
        const sa = cl((now - t0) / 4000);
        const t = reduce ? 0 : now / 1000;

        // scroll progress and speed (the sweep only fires while scrolling)
        const sy = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const prog = max > 0 ? cl(sy / max) : 0;
        speed += (Math.abs(sy - lastY) - speed) * 0.2;
        lastY = sy;
        const sweep = reduce ? 0 : cl(speed / 10);
        const uMax = W * NX + H * NY;
        const u0 = -60 + prog * (uMax + 120);

        for (const s of stars) {
          const d = Math.hypot(s.x - mx, s.y - my);
          const near = reduce ? 0 : Math.max(0, 1 - d / 150);
          const lift = near * near * 0.1;

          let env = 0; // random blink: quick pop, slower fade
          if (s.blink && !reduce) {
            const since = (t + s.off) % s.period;
            env = since < 0.12 ? since / 0.12 : Math.exp(-(since - 0.12) / 0.45);
          }
          let flash = 0; // scroll blink: star lights up as the line touches it
          if (sweep > 0) {
            const sd = s.x * NX + s.y * NY - u0;
            flash = (Math.exp((-sd * sd) / (2 * 16 * 16)) + (sd < 0 ? Math.exp(sd / 70) * 0.55 : 0)) * sweep;
          }
          const blink = Math.min(1, env + flash);

          const base = s.f * (0.85 + 0.15 * Math.sin(t * s.sp + s.ph));
          const a = cl(base + blink * BLINK_PEAK + lift) * sa * BRIGHTNESS * vis;
          const r = s.r + blink * 0.5 + near * 0.3;
          ctx!.globalAlpha = a;
          ctx!.fillStyle = "#dfe6ff";
          ctx!.beginPath();
          ctx!.arc(s.x, s.y, r, 0, 6.283);
          ctx!.fill();
          if (s.wm && blink > 0.7) {
            ctx!.globalAlpha = a * 0.35; // faint sparkle at the peak of a blink
            ctx!.fillRect(s.x - r * 3, s.y - 0.4, r * 6, 0.8);
            ctx!.fillRect(s.x - 0.4, s.y - r * 3, 0.8, r * 6);
          }
        }
        ctx!.globalAlpha = 1;
      }
      raf = requestAnimationFrame(frame);
    }

    const onMove = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; };
    const onLeave = () => { mx = my = -999; };
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(frame);
    };

    size();
    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", size);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="night-layer pointer-events-none fixed inset-0 -z-10 h-full w-full" />;
}

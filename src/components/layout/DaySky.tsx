"use client";

import { useEffect, useRef } from "react";

const rnd = Math.random;

/** Seconds a cloud layer takes to drift one screen-width. Bigger = slower. (Was 260 / 150: now very slow.) */
const FAR_CLOUDS_SECONDS = 1400;
const NEAR_CLOUDS_SECONDS = 900;

/** One soft cumulus cloud: a row of round puffs (taller in the middle) over a faint blue-grey underside. */
function cloud(g: CanvasRenderingContext2D, cx: number, cy: number, w: number, h: number, alpha: number) {
  const n = 9 + ((rnd() * 6) | 0);
  const under = g.createRadialGradient(cx, cy + h * 0.3, 0, cx, cy + h * 0.3, w * 0.55);
  under.addColorStop(0, `rgba(150,185,225,${(alpha * 0.28).toFixed(3)})`);
  under.addColorStop(1, "rgba(150,185,225,0)");
  g.save();
  g.translate(cx, cy + h * 0.3);
  g.scale(1, (h * 0.55) / (w * 0.55));
  g.translate(-cx, -(cy + h * 0.3));
  g.fillStyle = under;
  g.fillRect(cx - w * 0.6, cy - w, w * 1.2, w * 2);
  g.restore();
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const bump = Math.sin(Math.PI * t);
    const s = h * (0.45 + 0.85 * bump) * (0.7 + rnd() * 0.5);
    const x = cx + (t - 0.5) * w + (rnd() - 0.5) * h * 0.4;
    const y = cy - bump * h * 0.32 - rnd() * h * 0.14;
    const gr = g.createRadialGradient(x, y, 0, x, y, s);
    gr.addColorStop(0, `rgba(255,255,255,${alpha.toFixed(3)})`);
    gr.addColorStop(0.55, `rgba(255,255,255,${(alpha * 0.7).toFixed(3)})`);
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(x - s, y - s, s * 2, s * 2);
  }
}

/**
 * Light-mode background: a blue sky (CSS gradient) with a soft sun glow and two layers of clouds.
 * Each cloud layer is drawn ONCE into a canvas twice as wide as the screen whose picture repeats every
 * screen-width, then CSS slides it left forever (cheap, no per-frame drawing). Hidden in dark mode.
 */
export default function DaySky() {
  const far = useRef<HTMLCanvasElement>(null);
  const near = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    let drawnFor = "";
    let timer = 0;

    function paint(canvas: HTMLCanvasElement | null, W: number, H: number, count: number, size: [number, number], alpha: number) {
      const g = canvas?.getContext("2d");
      if (!canvas || !g) return;
      canvas.width = W * 2;
      canvas.height = H;
      g.clearRect(0, 0, W * 2, H);
      for (let i = 0; i < count; i++) {
        // spread evenly across the width, with some randomness, so there are no big gaps or clumps
        const x = ((i + 0.2 + rnd() * 0.6) / count) * W;
        const y = H * (0.08 + rnd() * 0.8);
        const w = W * (size[0] + rnd() * (size[1] - size[0]));
        const h = w * (0.2 + rnd() * 0.08);
        for (let k = -1; k <= 2; k++) cloud(g, x + k * W, y, w, h, alpha); // copies each side = seamless loop
      }
    }

    function draw() {
      const W = window.innerWidth;
      const H = Math.ceil(window.innerHeight * 0.85);
      const key = `${W}x${H}`;
      if (drawnFor === key) return;
      drawnFor = key;
      const small = W < 700;
      paint(far.current, W, H, small ? 4 : 7, [0.14, 0.22], 0.7);
      paint(near.current, W, H, small ? 3 : 5, [0.26, 0.4], 0.92);
    }

    // Only draw once the light theme is actually used (saves work for dark-mode visitors).
    const ensure = () => {
      if (html.dataset.theme === "light") draw();
    };
    ensure();
    const mo = new MutationObserver(ensure);
    mo.observe(html, { attributes: true, attributeFilter: ["data-theme"] });
    const onResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(ensure, 200);
    };
    window.addEventListener("resize", onResize);
    return () => {
      mo.disconnect();
      window.clearTimeout(timer);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div aria-hidden="true" className="day-layer pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#4a9ae6_0%,#6fb1f0_32%,#9dccf7_64%,#cbe6fb_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_86%_5%,rgba(255,255,240,0.95)_0,rgba(255,250,215,0.5)_7%,rgba(255,255,255,0)_30%)]" />
      <canvas ref={far} style={{ animationDuration: `${FAR_CLOUDS_SECONDS}s` }} className="cloud-drift absolute left-0 top-0 h-[85%] w-[200%] opacity-90" />
      <canvas ref={near} style={{ animationDuration: `${NEAR_CLOUDS_SECONDS}s` }} className="cloud-drift absolute left-0 top-[6%] h-[85%] w-[200%]" />
      <div className="absolute inset-x-0 bottom-0 h-[22%] bg-gradient-to-t from-white/35 to-transparent" />
    </div>
  );
}

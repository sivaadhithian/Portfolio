"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { DOT_GAIN, DOT_RADIUS, dotScale, loadPortraitDots, type PortraitDots } from "@/lib/portrait/dots";

/** The picture shown in the light theme. Use "/portrait.webp" for the black-and-white original instead. */
const LIGHT_PORTRAIT = "/portrait-colour.webp";

/** Share of dots that twinkle now and then (0 = a perfectly still portrait). */
const TWINKLE_SHARE = 0.012;
const TWINKLE_FPS = 30;

/**
 * Your portrait, made of stars. The dots come from public/portrait-dots.bin (one dot per star).
 * Layer 1 is drawn once (and again if the window is resized); layer 2 only animates a few
 * hundred dots so the portrait feels alive without costing much.
 *
 * Light theme: the dots are hidden and your normal portrait (LIGHT_PORTRAIT below, same framing as portrait.webp) is shown instead
 * (see .portrait-photo and the LIGHT THEME block in globals.css).
 *
 * The box carries data-intro-portrait: the galaxy intro flies its particles to these same dots,
 * so when the intro ends this portrait is already underneath them.
 */
export default function DotPortrait({ className, style }: { className?: string; style?: CSSProperties }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const baseRef = useRef<HTMLCanvasElement>(null);
  const glowRef = useRef<HTMLCanvasElement>(null);
  const [dots, setDots] = useState<PortraitDots | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    void loadPortraitDots().then((d) => {
      if (alive) setDots(d);
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const box = boxRef.current;
    const base = baseRef.current;
    const glow = glowRef.current;
    if (!dots || !box || !base || !glow) return;
    const bctx = base.getContext("2d");
    const gctx = glow.getContext("2d");
    if (!bctx || !gctx) return;

    let raf = 0;
    let cssW = 0;
    let cssH = 0;
    let dpr = 1;
    let twinkle: { i: number; ph: number; sp: number }[] = [];
    let count = 0;

    function draw() {
      const r = box!.getBoundingClientRect();
      cssW = r.width;
      cssH = r.height;
      if (cssW < 2 || cssH < 2) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      for (const c of [base!, glow!]) {
        c.width = Math.round(cssW * dpr);
        c.height = Math.round(cssH * dpr);
      }
      bctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      gctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      bctx!.clearRect(0, 0, cssW, cssH);

      count = dots!.count; // every dot, on every device and at every size: the portrait is an exact scaled copy of the reference render
      const k = dotScale(cssH);
      // batch dots by (size, brightness step): far fewer draw calls than one per dot
      const buckets = new Map<number, number[]>();
      for (let i = 0; i < count; i++) {
        const key = dots!.size[i] * 32 + (dots!.gray[i] >> 3);
        const list = buckets.get(key);
        if (list) list.push(i);
        else buckets.set(key, [i]);
      }
      for (const [key, list] of buckets) {
        const size = Math.floor(key / 32);
        const v = Math.round((((key % 32) << 3) + 4) * DOT_GAIN);
        bctx!.fillStyle = `rgb(${v},${v},${Math.min(255, Math.round(v * 1.03))})`;
        bctx!.beginPath();
        const rad = DOT_RADIUS[size] * k;
        for (const i of list) {
          const x = (dots!.x[i] / 65535) * cssW;
          const y = (dots!.y[i] / 65535) * cssH;
          bctx!.moveTo(x + rad, y);
          bctx!.arc(x, y, rad, 0, 6.2832);
        }
        bctx!.fill();
      }

      // pick the twinkling stars from the bright, medium and large dots
      const want = Math.round(count * TWINKLE_SHARE);
      twinkle = [];
      for (let tries = 0; twinkle.length < want && tries < want * 6; tries++) {
        const i = (Math.random() * count) | 0;
        if (dots!.gray[i] > 150) twinkle.push({ i, ph: Math.random() * 6.28, sp: 0.5 + Math.random() * 1.4 });
      }
      setReady(true);
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const html = document.documentElement;
    let last = 0;
    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      if (now - last < 1000 / TWINKLE_FPS) return;
      last = now;
      if (html.dataset.intro === "active" || document.hidden || cssW < 2) return;
      gctx!.clearRect(0, 0, cssW, cssH);
      const k = dotScale(cssH);
      gctx!.fillStyle = "#fff";
      for (const t of twinkle) {
        const pulse = Math.pow(Math.max(0, Math.sin(now / 1000 * t.sp + t.ph)), 12); // brief flash, long rest
        if (pulse < 0.04) continue;
        const x = (dots!.x[t.i] / 65535) * cssW;
        const y = (dots!.y[t.i] / 65535) * cssH;
        gctx!.globalAlpha = 0.9 * pulse;
        gctx!.beginPath();
        gctx!.arc(x, y, (DOT_RADIUS[dots!.size[t.i]] + 0.7 * pulse) * k, 0, 6.2832);
        gctx!.fill();
      }
      gctx!.globalAlpha = 1;
    }

    draw();
    if (!reduce && TWINKLE_SHARE > 0) raf = requestAnimationFrame(frame);

    let timer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(draw, 120);
    });
    ro.observe(box);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      ro.disconnect();
    };
  }, [dots]);

  return (
    <div
      ref={boxRef}
      role="img"
      aria-label="Portrait of Sivaadhithian, drawn with stars"
      data-intro-portrait=""
      data-dot-portrait=""
      className={className}
      style={style}
    >
      <canvas ref={baseRef} aria-hidden="true" className={cn("absolute inset-0 h-full w-full transition-opacity duration-1000", ready ? "opacity-100" : "opacity-0")} />
      <canvas ref={glowRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />
      {/* Only visible in the light theme; never downloaded in dark mode (lazy + display:none) */}
      <Image
        src={LIGHT_PORTRAIT}
        alt=""
        fill
        sizes="(min-width: 768px) 60vw, 430px"
        className="portrait-photo object-contain object-bottom"
      />
    </div>
  );
}
